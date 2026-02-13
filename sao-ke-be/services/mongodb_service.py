from pymongo import MongoClient
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
import csv
import logging
from datetime import datetime
from config import Config

logger = logging.getLogger(__name__)

class MongoDBService:
    def __init__(self):
        self.client = None
        self.db = None
        self.collection = None
        self.connect()
    
    def connect(self):
        """Kết nối đến MongoDB Atlas"""
        try:
            # Tạo MongoDB client
            self.client = MongoClient(
                Config.MONGODB_URI,
                serverSelectionTimeoutMS=5000,  # 5 giây timeout
                connectTimeoutMS=10000,         # 10 giây timeout kết nối
                socketTimeoutMS=10000           # 10 giây timeout socket
            )
            
            # Test kết nối
            self.client.admin.command('ping')
            logger.info("Kết nối MongoDB Atlas thành công!")
            
            # Lấy database và collection
            self.db = self.client[Config.MONGODB_DATABASE]
            self.collection = self.db[Config.MONGODB_COLLECTION]
            
            # Tạo index cho các trường thường query
            self._create_indexes()
            
        except (ConnectionFailure, ServerSelectionTimeoutError) as e:
            logger.error(f"Lỗi kết nối MongoDB: {e}")
            raise
        except Exception as e:
            logger.error(f"Lỗi không xác định: {e}")
            raise
    
    def _create_indexes(self):
        """Tạo các index cần thiết"""
        try:
            # Index cho date_time để tìm kiếm theo thời gian
            self.collection.create_index("date_time")
            
            # Index cho detail để tìm kiếm theo nội dung
            self.collection.create_index("detail")
            
            # Index cho credit và debit để tìm kiếm theo số tiền
            self.collection.create_index("credit")
            self.collection.create_index("debit")
            
            logger.info("Đã tạo các index cần thiết")
        except Exception as e:
            logger.warning(f"Không thể tạo index: {e}")
    
    def close_connection(self):
        """Đóng kết nối MongoDB"""
        if self.client:
            self.client.close()
            logger.info("Đã đóng kết nối MongoDB")
    
    def import_csv_to_mongodb(self, csv_file_path):
        """Import dữ liệu từ CSV vào MongoDB"""
        try:
            # Đọc file CSV
            records = []
            with open(csv_file_path, 'r', encoding='utf-8') as file:
                csv_reader = csv.DictReader(file)
                for row in csv_reader:
                    # Thêm timestamp cho mỗi record
                    row['imported_at'] = datetime.now()
                    row['_id'] = f"{row.get('date_time', '')}_{row.get('transaction_code', '')}"
                    records.append(row)
            
            logger.info(f"Đã đọc {len(records)} records từ CSV")
            
            # Xóa dữ liệu cũ (nếu có)
            self.collection.delete_many({})
            logger.info("Đã xóa dữ liệu cũ")
            
            # Insert dữ liệu mới
            if records:
                result = self.collection.insert_many(records)
                logger.info(f"Đã import {len(result.inserted_ids)} records vào MongoDB")
                return len(result.inserted_ids)
            else:
                logger.warning("Không có dữ liệu để import")
                return 0
                
        except Exception as e:
            logger.error(f"Lỗi khi import CSV: {e}")
            raise
    
    def search_transactions(self, name='', amount='', content='', dateFrom='', dateTo='', 
                          creditFrom='', creditTo='', debitFrom='', debitTo=''):
        """Tìm kiếm giao dịch trong MongoDB"""
        try:
            # Xây dựng query filter
            query_filter = {}
            
            # Filter theo tên người gửi/nhận
            if name:
                query_filter['detail'] = {'$regex': name, '$options': 'i'}
            
            # Filter theo số tiền
            if amount:
                amount_regex = {'$regex': str(amount), '$options': 'i'}
                query_filter['$or'] = [
                    {'credit': amount_regex},
                    {'debit': amount_regex}
                ]
            
            # Filter theo nội dung
            if content:
                query_filter['detail'] = {'$regex': content, '$options': 'i'}
            
            # Filter theo khoảng thời gian
            if dateFrom or dateTo:
                date_filter = {}
                if dateFrom:
                    # Convert YYYY-MM-DD to DD/MM/YYYY format
                    from_date = datetime.strptime(dateFrom, '%Y-%m-%d')
                    date_filter['$gte'] = from_date.strftime('%d/%m/%Y')
                if dateTo:
                    to_date = datetime.strptime(dateTo, '%Y-%m-%d')
                    date_filter['$lte'] = to_date.strftime('%d/%m/%Y')
                
                if date_filter:
                    query_filter['date_time'] = date_filter
            
            # Filter theo khoảng credit
            if creditFrom or creditTo:
                credit_filter = {}
                if creditFrom:
                    credit_from_num = float(creditFrom.replace(',', '').replace('₫', '').strip())
                    credit_filter['$gte'] = credit_from_num
                if creditTo:
                    credit_to_num = float(creditTo.replace(',', '').replace('₫', '').strip())
                    credit_filter['$lte'] = credit_to_num
                
                if credit_filter:
                    query_filter['credit_numeric'] = credit_filter
            
            # Filter theo khoảng debit
            if debitFrom or debitTo:
                debit_filter = {}
                if debitFrom:
                    debit_from_num = float(debitFrom.replace(',', '').replace('₫', '').strip())
                    debit_filter['$gte'] = debit_from_num
                if debitTo:
                    debit_to_num = float(debitTo.replace(',', '').replace('₫', '').strip())
                    debit_filter['$lte'] = debit_to_num
                
                if debit_filter:
                    query_filter['debit_numeric'] = debit_filter
            
            # Thực hiện query
            cursor = self.collection.find(query_filter)
            results = list(cursor)
            
            logger.info(f"Tìm thấy {len(results)} records")
            return results
            
        except Exception as e:
            logger.error(f"Lỗi khi tìm kiếm: {e}")
            return []
    
    def get_statistics(self):
        """Lấy thống kê từ MongoDB"""
        try:
            # Tổng số giao dịch
            total_transactions = self.collection.count_documents({})
            
            # Pipeline để tính tổng credit và debit
            pipeline = [
                {
                    '$group': {
                        '_id': None,
                        'total_credit': {'$sum': '$credit_numeric'},
                        'total_debit': {'$sum': '$debit_numeric'},
                        'min_date': {'$min': '$date_time'},
                        'max_date': {'$max': '$date_time'}
                    }
                }
            ]
            
            stats_result = list(self.collection.aggregate(pipeline))
            
            if stats_result:
                stats = stats_result[0]
                return {
                    'total_transactions': total_transactions,
                    'total_credit': float(stats.get('total_credit', 0)),
                    'total_debit': float(stats.get('total_debit', 0)),
                    'date_range': {
                        'earliest': stats.get('min_date'),
                        'latest': stats.get('max_date')
                    }
                }
            else:
                return {
                    'total_transactions': total_transactions,
                    'total_credit': 0.0,
                    'total_debit': 0.0,
                    'date_range': {
                        'earliest': None,
                        'latest': None
                    }
                }
                
        except Exception as e:
            logger.error(f"Lỗi khi lấy thống kê: {e}")
            return {}
    
    def get_connection_status(self):
        """Kiểm tra trạng thái kết nối"""
        try:
            self.client.admin.command('ping')
            return {
                'status': 'connected',
                'database': Config.MONGODB_DATABASE,
                'collection': Config.MONGODB_COLLECTION,
                'total_documents': self.collection.count_documents({})
            }
        except Exception as e:
            return {
                'status': 'disconnected',
                'error': str(e)
            } 