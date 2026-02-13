from flask import Flask
from flask_cors import CORS
from controllers.controller import sao_ke_blueprint
from config import Config
import logging

# Cấu hình logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def create_app():
    """Factory function để tạo Flask app"""
    app = Flask(__name__)
    
    # Cấu hình CORS - cho phép Vercel và localhost
    CORS(app, origins=[
        "http://localhost:3000",  # React dev server
        "http://localhost:8000",  # Có thể là port khác
        "https://transation-report-j82tozo12-anhxuans-projects.vercel.app",  # Vercel domain thực tế
        "https://*.vercel.app",  # Cho phép tất cả subdomain Vercel
    ])
    
    # Đăng ký Blueprint
    app.register_blueprint(sao_ke_blueprint, url_prefix='/api')
    
    # Route mặc định
    @app.route('/')
    def home():
        return {
            'message': 'Sao Kê API',
            'version': '1.0.0',
            'endpoints': {
                'search': '/api/query',
                'import_mongodb': '/api/import-mongodb',
                'clear_mongodb': '/api/clear-mongodb',
                'stats': '/api/stats',
                'health': '/api/health',
                'mongodb_status': '/api/mongodb-status'
            }
        }
    
    # Redirect routes để chuyển hướng các request sai
    @app.route('/query')
    def redirect_query():
        from flask import request, redirect
        # Lấy tất cả query parameters
        query_string = request.query_string.decode('utf-8')
        # Chuyển hướng đến endpoint đúng
        return redirect(f'/api/query?{query_string}', code=301)
    
    @app.route('/stats')
    def redirect_stats():
        from flask import redirect
        return redirect('/api/stats', code=301)
    
    @app.route('/health')
    def redirect_health():
        from flask import redirect
        return redirect('/api/health', code=301)
    
    # Error handler
    @app.errorhandler(404)
    def not_found(error):
        return {'error': 'Endpoint không tồn tại'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        logger.error(f"Internal server error: {error}")
        return {'error': 'Lỗi server nội bộ'}, 500
    
    return app

if __name__ == '__main__':
    app = create_app()
    
    # Lấy port từ Config
    port = Config.PORT
    
    logger.info(f"Starting server on port {port}")
    logger.info(f"MongoDB URI: {Config.MONGODB_URI}")
    logger.info(f"MongoDB Database: {Config.MONGODB_DATABASE}")
    logger.info(f"MongoDB Collection: {Config.MONGODB_COLLECTION}")
    
    app.run(host='0.0.0.0', port=port, debug=Config.FLASK_DEBUG)