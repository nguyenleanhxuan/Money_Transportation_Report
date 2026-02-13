from flask import Blueprint, request, jsonify
from services.service import SaoKeService
import logging

# Cấu hình logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Tạo Blueprint
sao_ke_blueprint = Blueprint('sao_ke', __name__)

# Khởi tạo services
csv_service = None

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
@sao_ke_blueprint.route('/stats', methods=['GET'])
def get_statistics():
    """
    API endpoint để lấy thống kê về dữ liệu
    """
    try:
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
            'csv_service': {
                'available': csv_service is not None
            }
        }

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

