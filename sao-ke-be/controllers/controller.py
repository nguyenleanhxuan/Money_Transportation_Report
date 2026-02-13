from flask import Blueprint, request, jsonify
# from services.mongodb_service import MongoDBService
from services.service import SaoKeService
import logging
from config import Config

# Cấu hình logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Tạo Blueprint
sao_ke_blueprint = Blueprint('sao_ke', __name__)

# Khởi tạo services
mongodb_service = None
csv_service = None

# MongoDB is disabled for local CSV runs.
# try:
#     mongodb_service = MongoDBService()
#     logger.info("MongoDB service initialized successfully")
# except Exception as e:
#     logger.error(f"MongoDB service initialization failed: {e}")

try:
    csv_service = SaoKeService()
    logger.info("CSV service initialized successfully")
except Exception as e:
    logger.error(f"CSV service initialization failed: {e}")

@sao_ke_blueprint.route('/query', methods=['GET'])
def query():
    """
    API endpoint để tìm kiếm giao dịch
    Query parameters:
    - name: Tên người gửi
    - amount: Số tiền (tìm trong credit hoặc debit)
    - content: Nội dung giao dịch
    """
    try:
        # Lấy các tham số từ request
        name = request.args.get('name', '').strip()
        amount = request.args.get('amount', '').strip()
        content = request.args.get('content', '').strip()
        dateFrom = request.args.get('dateFrom', '').strip()
        dateTo = request.args.get('dateTo', '').strip()
        creditFrom = request.args.get('creditFrom', '').strip()
        creditTo = request.args.get('creditTo', '').strip()
        debitFrom = request.args.get('debitFrom', '').strip()
        debitTo = request.args.get('debitTo', '').strip()
        
        # Log request
        logger.info(f"Search request - name: '{name}', amount: '{amount}', content: '{content}', dateFrom: '{dateFrom}', dateTo: '{dateTo}', creditFrom: '{creditFrom}', creditTo: '{creditTo}', debitFrom: '{debitFrom}', debitTo: '{debitTo}'")
        
        # Validate input
        if not any([name, amount, content, dateFrom, dateTo, creditFrom, creditTo, debitFrom, debitTo]):
            print("DEBUG - No search criteria provided, but continuing anyway for testing")
        
        # MongoDB search is disabled for local CSV runs.
        # if mongodb_service:
        #     logger.info("Using MongoDB service for search")
        #     results = mongodb_service.search_transactions(
        #         name, amount, content, dateFrom, dateTo, creditFrom, creditTo, debitFrom, debitTo
        #     )
        #     return jsonify(results)

        if not csv_service:
            return jsonify({
                'error': 'CSV service không khả dụng'
            }), 500

        logger.info("Using CSV service for search")
        df = csv_service.search_transactions(
            name, amount, content, dateFrom, dateTo, creditFrom, creditTo, debitFrom, debitTo
        )
        results = df.fillna('').to_dict(orient='records')
        return jsonify(results)
            
    except Exception as e:
        logger.error(f"Error in query endpoint: {str(e)}")
        return jsonify({
            'error': 'Có lỗi xảy ra trong quá trình xử lý yêu cầu'
        }), 500



@sao_ke_blueprint.route('/import-mongodb', methods=['POST'])
def import_to_mongodb():
    """
    API endpoint để import dữ liệu từ CSV vào MongoDB
    """
    try:
        if not mongodb_service:
            return jsonify({
                'error': 'MongoDB service không khả dụng'
            }), 500
        
        logger.info("Import to MongoDB request received")
        return jsonify({
            'message': 'Import feature temporarily disabled',
            'imported_count': 0
        }), 200
        
    except Exception as e:
        logger.error(f"Error in import-mongodb endpoint: {str(e)}")
        return jsonify({
            'error': f'Lỗi khi import dữ liệu vào MongoDB: {str(e)}'
        }), 500

@sao_ke_blueprint.route('/clear-mongodb', methods=['POST'])
def clear_mongodb():
    """
    API endpoint để xóa tất cả dữ liệu trong MongoDB
    """
    try:
        if not mongodb_service:
            return jsonify({
                'error': 'MongoDB service không khả dụng'
            }), 500
        
        logger.info("Clear MongoDB request received")
        
        # Xóa tất cả documents
        result = mongodb_service.collection.delete_many({})
        
        return jsonify({
            'message': f'Đã xóa {result.deleted_count} records từ MongoDB',
            'deleted_count': result.deleted_count
        }), 200
        
    except Exception as e:
        logger.error(f"Error in clear-mongodb endpoint: {str(e)}")
        return jsonify({
            'error': f'Lỗi khi xóa dữ liệu MongoDB: {str(e)}'
        }), 500

@sao_ke_blueprint.route('/stats', methods=['GET'])
def get_statistics():
    """
    API endpoint để lấy thống kê về dữ liệu
    """
    try:
        # MongoDB stats is disabled for local CSV runs.
        # if mongodb_service:
        #     logger.info("Using MongoDB service for statistics")
        #     stats = mongodb_service.get_statistics()
        #     return jsonify(stats), 200

        if not csv_service:
            return jsonify({
                'error': 'CSV service không khả dụng'
            }), 500

        logger.info("Using CSV service for statistics")
        stats = csv_service.get_statistics()
        return jsonify(stats), 200
        
    except Exception as e:
        logger.error(f"Error in stats endpoint: {str(e)}")
        return jsonify({
            'error': f'Lỗi khi lấy thống kê: {str(e)}'
        }), 500

@sao_ke_blueprint.route('/health', methods=['GET'])
def health_check():
    """
    API endpoint để kiểm tra trạng thái của service
    """
    try:
        health_status = {
            'status': 'healthy',
            'message': 'Service đang hoạt động bình thường',
            'mongodb_service': {
                'available': False,
                'status': 'not_initialized'
            },
            'csv_service': {
                'available': csv_service is not None
            }
        }
        
        # MongoDB status check is disabled for local CSV runs.
        # if mongodb_service:
        #     try:
        #         mongo_status = mongodb_service.get_connection_status()
        #         health_status['mongodb_service']['available'] = True
        #         health_status['mongodb_service']['status'] = mongo_status['status']
        #         health_status['mongodb_service']['database'] = mongo_status.get('database')
        #         health_status['mongodb_service']['collection'] = mongo_status.get('collection')
        #         health_status['mongodb_service']['total_documents'] = mongo_status.get('total_documents')
        #     except Exception as e:
        #         health_status['mongodb_service']['available'] = False
        #         health_status['mongodb_service']['status'] = 'error'
        #         health_status['mongodb_service']['error'] = str(e)

        if not csv_service:
            health_status['status'] = 'unhealthy'
            health_status['message'] = 'CSV service khong kha dung'
        else:
            health_status['message'] = 'Dang dung CSV'
        
        return jsonify(health_status), 200
        
    except Exception as e:
        logger.error(f"Error in health check: {str(e)}")
        return jsonify({
            'status': 'unhealthy',
            'error': str(e)
        }), 500

@sao_ke_blueprint.route('/mongodb-status', methods=['GET'])
def mongodb_status():
    """
    API endpoint để kiểm tra trạng thái MongoDB
    """
    try:
        if not mongodb_service:
            return jsonify({
                'status': 'not_available',
                'message': 'MongoDB service không được khởi tạo'
            }), 503
        
        status = mongodb_service.get_connection_status()
        return jsonify(status), 200
        
    except Exception as e:
        logger.error(f"Error in mongodb-status endpoint: {str(e)}")
        return jsonify({
            'status': 'error',
            'error': str(e)
        }), 500 