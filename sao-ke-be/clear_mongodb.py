#!/usr/bin/env python3
"""
Script để xóa dữ liệu cũ trong MongoDB
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.mongodb_service import MongoDBService
import logging

# Cấu hình logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def clear_mongodb_data():
    """Xóa tất cả dữ liệu trong MongoDB collection"""
    try:
        logger.info("Đang kết nối đến MongoDB...")
        mongo_service = MongoDBService()
        
        # Xóa tất cả documents trong collection
        result = mongo_service.collection.delete_many({})
        
        logger.info(f"✅ Đã xóa {result.deleted_count} documents từ MongoDB")
        
        # Kiểm tra lại
        count = mongo_service.collection.count_documents({})
        logger.info(f"📊 Số documents còn lại: {count}")
        
        return True
        
    except Exception as e:
        logger.error(f"❌ Lỗi khi xóa dữ liệu: {e}")
        return False

if __name__ == "__main__":
    print("🗑️ XÓA DỮ LIỆU MONGODB")
    print("=" * 40)
    
    confirm = input("Bạn có chắc muốn xóa tất cả dữ liệu trong MongoDB? (y/N): ").strip().lower()
    
    if confirm == 'y':
        if clear_mongodb_data():
            print("✅ Xóa dữ liệu thành công!")
            print("Bây giờ bạn có thể import lại dữ liệu.")
        else:
            print("❌ Xóa dữ liệu thất bại!")
    else:
        print("❌ Hủy thao tác xóa dữ liệu.") 