import pandas as pd
import os
from datetime import datetime

class SaoKeService:
    def __init__(self, csv_file='chuyen_khoan.csv'):
        self.csv_file = csv_file
        self.data = None
        self.last_modified = None
        self.load_data()
    
    def load_data(self):
        """Load dữ liệu từ file CSV"""
        try:
            # Kiểm tra file có tồn tại không
            if not os.path.exists(self.csv_file):
                raise FileNotFoundError(f"Không tìm thấy file {self.csv_file}")
            
            # Kiểm tra file có thay đổi không
            current_modified = os.path.getmtime(self.csv_file)
            if self.last_modified is None or current_modified > self.last_modified:
                self.data = pd.read_csv(self.csv_file, encoding='utf-8')
                self.last_modified = current_modified
                print(f"Đã load lại dữ liệu từ {self.csv_file}")
            
        except Exception as e:
            print(f"Lỗi khi load dữ liệu: {str(e)}")
            raise
    
    def reload_data(self):
        """Reload dữ liệu từ file CSV"""
        self.last_modified = None
        self.load_data()
    
    def search_transactions(self, name='', amount='', content='', dateFrom='', dateTo='', creditFrom='', creditTo='', debitFrom='', debitTo=''):
        """
        Tìm kiếm giao dịch theo các tiêu chí
        Args:
            name: Tên người gửi
            amount: Số tiền (tìm trong credit hoặc debit)
            content: Nội dung giao dịch
            dateFrom: Ngày bắt đầu (YYYY-MM-DD)
            dateTo: Ngày kết thúc (YYYY-MM-DD)
        Returns:
            DataFrame: Kết quả tìm kiếm
        """
        try:
            import pandas as pd
            from datetime import datetime
            
            # Reload dữ liệu để đảm bảo cập nhật
            self.load_data()
            
            if self.data is None or self.data.empty:
                return pd.DataFrame()
            
            # Tạo bản copy để filter
            filtered_data = self.data.copy()
            
            # Filter theo tên người gửi (tìm trong detail)
            if name:
                name_lower = name.lower()
                filtered_data = filtered_data[
                    filtered_data['detail'].str.lower().str.contains(name_lower, na=False)
                ]
            
            # Filter theo số tiền (tìm trong credit hoặc debit)
            if amount:
                amount_str = str(amount)
                filtered_data = filtered_data[
                    (filtered_data['credit'].astype(str).str.contains(amount_str, na=False)) |
                    (filtered_data['debit'].astype(str).str.contains(amount_str, na=False))
                ]
            
            # Filter theo khoảng tiền credit
            if creditFrom or creditTo:
                print(f"Filtering credit range: {creditFrom} to {creditTo}")
                print(f"Data count before credit filter: {len(filtered_data)}")
                
                # Debug: check credit column data types and sample values
                print("Credit column info:")
                print(f"  Data type: {filtered_data['credit'].dtype}")
                print(f"  Sample values: {filtered_data['credit'].head(10).tolist()}")
                print(f"  Null values: {filtered_data['credit'].isna().sum()}")
                
                # Convert credit column to numeric, removing currency symbols and commas
                # First convert to string, then clean and convert to numeric
                filtered_data['credit_numeric'] = pd.to_numeric(
                    filtered_data['credit'].astype(str).str.replace(r'[,\s₫]', '', regex=True), 
                    errors='coerce'
                )
                
                print("Credit numeric conversion:")
                print(f"  Sample converted values: {filtered_data['credit_numeric'].head(10).tolist()}")
                print(f"  Null values after conversion: {filtered_data['credit_numeric'].isna().sum()}")
                
                if creditFrom:
                    credit_from_num = float(creditFrom.replace(',', '').replace('₫', '').strip())
                    filtered_data = filtered_data[filtered_data['credit_numeric'] >= credit_from_num]
                    print(f"After creditFrom filter: {len(filtered_data)} records")
                
                if creditTo:
                    credit_to_num = float(creditTo.replace(',', '').replace('₫', '').strip())
                    filtered_data = filtered_data[filtered_data['credit_numeric'] <= credit_to_num]
                    print(f"After creditTo filter: {len(filtered_data)} records")
                
                # Remove temporary column
                filtered_data = filtered_data.drop('credit_numeric', axis=1)
            
            # Filter theo khoảng tiền debit
            if debitFrom or debitTo:
                print(f"Filtering debit range: {debitFrom} to {debitTo}")
                print(f"Data count before debit filter: {len(filtered_data)}")
                
                # Debug: check debit column data types and sample values
                print("Debit column info:")
                print(f"  Data type: {filtered_data['debit'].dtype}")
                print(f"  Sample values: {filtered_data['debit'].head(10).tolist()}")
                print(f"  Null values: {filtered_data['debit'].isna().sum()}")
                
                # Convert debit column to numeric, removing currency symbols and commas
                # First convert to string, then clean and convert to numeric
                filtered_data['debit_numeric'] = pd.to_numeric(
                    filtered_data['debit'].astype(str).str.replace(r'[,\s₫]', '', regex=True), 
                    errors='coerce'
                )
                
                print("Debit numeric conversion:")
                print(f"  Sample converted values: {filtered_data['debit_numeric'].head(10).tolist()}")
                print(f"  Null values after conversion: {filtered_data['debit_numeric'].isna().sum()}")
                
                if debitFrom:
                    debit_from_num = float(debitFrom.replace(',', '').replace('₫', '').strip())
                    filtered_data = filtered_data[filtered_data['debit_numeric'] >= debit_from_num]
                    print(f"After debitFrom filter: {len(filtered_data)} records")
                
                if debitTo:
                    debit_to_num = float(debitTo.replace(',', '').replace('₫', '').strip())
                    filtered_data = filtered_data[filtered_data['debit_numeric'] <= debit_to_num]
                    print(f"After debitTo filter: {len(filtered_data)} records")
                
                # Remove temporary column
                filtered_data = filtered_data.drop('debit_numeric', axis=1)
            
            # Filter theo nội dung giao dịch
            if content:
                content_lower = content.lower()
                filtered_data = filtered_data[
                    filtered_data['detail'].str.lower().str.contains(content_lower, na=False)
                ]
            
            # Filter theo khoảng thời gian
            if dateFrom or dateTo:
                print(f"Filtering date range: {dateFrom} to {dateTo}")
                print(f"Original data count: {len(filtered_data)}")
                
                # Extract date part from date_time (before underscore)
                filtered_data['date_part'] = filtered_data['date_time'].str.split('_').str[0]
                
                # Convert date_part to datetime for proper comparison
                
                # Convert DD/MM/YYYY to datetime
                filtered_data['date_parsed'] = pd.to_datetime(filtered_data['date_part'], format='%d/%m/%Y', errors='coerce')
                
                # Test specific date parsing
                print("Testing specific date parsing:")
                test_dates = ['03/09/2024', '09/09/2024']
                for test_date in test_dates:
                    parsed = pd.to_datetime(test_date, format='%d/%m/%Y')
                    print(f"  '{test_date}' -> {parsed} (type: {type(parsed)})")
                
                # Debug: show some sample dates
                print("Sample date parts in data:")
                print(filtered_data['date_part'].head(10))
                print("Sample parsed dates:")
                print(filtered_data['date_parsed'].head(10))
                print("Sample original date_time:")
                print(filtered_data['date_time'].head(10))
                
                # Check if date_part contains any invalid values
                print("Checking for invalid date formats:")
                invalid_dates = filtered_data[filtered_data['date_parsed'].isna()]
                if not invalid_dates.empty:
                    print("Found records with invalid date format:")
                    print(invalid_dates[['date_time', 'date_part', 'date_parsed']])
                else:
                    print("All dates are valid")
                
                # Check date format consistency
                print("Date format check:")
                sample_dates = filtered_data['date_part'].dropna().head(10)
                for i, date in enumerate(sample_dates):
                    print(f"Date {i+1}: '{date}' (length: {len(str(date))})")
                
                # Show all unique dates in data
                print("All unique dates in data:")
                all_dates = sorted(filtered_data['date_part'].unique())
                print(all_dates)
                
                if dateFrom:
                    # Convert YYYY-MM-DD to datetime
                    from_date_parsed = pd.to_datetime(dateFrom, format='%Y-%m-%d')
                    print(f"From date (parsed): {from_date_parsed}")
                    print(f"From date type: {type(from_date_parsed)}")
                    
                    # Convert to date only (remove time component)
                    from_date_only = from_date_parsed.date()
                    filtered_data['date_only'] = filtered_data['date_parsed'].dt.date
                    
                    print(f"From date (date only): {from_date_only}")
                    
                    # Debug: show all available dates and their parsed versions
                    print("All available dates with their parsed versions:")
                    date_debug = filtered_data[['date_time', 'date_part', 'date_parsed', 'date_only']].copy()
                    date_debug = date_debug.sort_values('date_parsed')
                    print(date_debug.head(20))
                    
                    # Test the comparison using date only
                    test_comparison = filtered_data['date_only'] >= from_date_only
                    print(f"Records matching from_date: {test_comparison.sum()}")
                    print(f"Sample records matching from_date:")
                    matching_records = filtered_data[filtered_data['date_only'] >= from_date_only]
                    if not matching_records.empty:
                        print(matching_records[['date_time', 'date_part', 'date_parsed', 'date_only']].head(10))
                    else:
                        print("No records match from_date")
                    
                    filtered_data = filtered_data[
                        filtered_data['date_only'] >= from_date_only
                    ]
                    print(f"After from_date filter: {len(filtered_data)} records")
                
                if dateTo:
                    # Convert YYYY-MM-DD to datetime
                    to_date_parsed = pd.to_datetime(dateTo, format='%Y-%m-%d')
                    print(f"To date (parsed): {to_date_parsed}")
                    print(f"To date type: {type(to_date_parsed)}")
                    
                    # Convert to date only (remove time component)
                    to_date_only = to_date_parsed.date()
                    # date_only column already exists from dateFrom filter
                    
                    print(f"To date (date only): {to_date_only}")
                    
                    # Show what dates are available before filtering
                    print("Available dates before to_date filter:")
                    available_dates = sorted(filtered_data['date_part'].unique())
                    print(available_dates)
                    
                    # Debug: show remaining dates and their parsed versions
                    print("Remaining dates with their parsed versions:")
                    remaining_debug = filtered_data[['date_time', 'date_part', 'date_parsed', 'date_only']].copy()
                    remaining_debug = remaining_debug.sort_values('date_parsed')
                    print(remaining_debug.head(20))
                    
                    # Test the comparison using date only
                    test_comparison = filtered_data['date_only'] <= to_date_only
                    print(f"Records matching to_date: {test_comparison.sum()}")
                    print(f"Sample records matching to_date:")
                    matching_records = filtered_data[filtered_data['date_only'] <= to_date_only]
                    if not matching_records.empty:
                        print(matching_records[['date_time', 'date_part', 'date_parsed', 'date_only']].head(10))
                    else:
                        print("No records match to_date")
                    
                    filtered_data = filtered_data[
                        filtered_data['date_only'] <= to_date_only
                    ]
                    print(f"After to_date filter: {len(filtered_data)} records")
                
                print(f"Final filtered data count: {len(filtered_data)}")
                
                # Remove temporary columns
                filtered_data = filtered_data.drop(['date_part', 'date_parsed', 'date_only'], axis=1)
            
            return filtered_data
            
        except Exception as e:
            print(f"Lỗi khi tìm kiếm: {str(e)}")
            return pd.DataFrame()
    
    def get_statistics(self):
        """Lấy thống kê cơ bản về dữ liệu"""
        try:
            self.load_data()
            if self.data is None or self.data.empty:
                return {}
            
            # Chuyển đổi numpy types thành Python native types để JSON serializable
            stats = {
                'total_transactions': int(len(self.data)),
                'total_credit': float(self.data['credit'].sum()) if 'credit' in self.data.columns else 0.0,
                'total_debit': float(self.data['debit'].sum()) if 'debit' in self.data.columns else 0.0,
                'date_range': {
                    'earliest': str(self.data['date_time'].min()) if 'date_time' in self.data.columns else None,
                    'latest': str(self.data['date_time'].max()) if 'date_time' in self.data.columns else None
                }
            }
            return stats
            
        except Exception as e:
            print(f"Lỗi khi lấy thống kê: {str(e)}")
            return {} 