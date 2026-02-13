#!/usr/bin/env python3
"""
Script test để kiểm tra kết nối MongoDB Atlas và import dữ liệu
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.mongodb_service import MongoDBService
from config import Config
import logging

# Cấu hình logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def test_mongodb_connection():
    """Test kết nối MongoDB"""
    try:
        logger.info("Testing MongoDB connection...")
        logger.info(f"MongoDB URI: {Config.MONGODB_URI}")
        logger.info(f"Database: {Config.MONGODB_DATABASE}")
        logger.info(f"Collection: {Config.MONGODB_COLLECTION}")
        
        # Khởi tạo MongoDB service
        mongo_service = MongoDBService()
        
        # Kiểm tra trạng thái kết nối
        status = mongo_service.get_connection_status()
        logger.info(f"Connection status: {status}")
        
        if status['status'] == 'connected':
            logger.info("✅ MongoDB connection successful!")
            return True
        else:
            logger.error(f"❌ MongoDB connection failed: {status}")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error testing MongoDB connection: {e}")
        return False

def test_import_data():
    """Test import dữ liệu từ CSV vào MongoDB"""
    try:
        logger.info("Testing data import...")
        
        # Kiểm tra file CSV có tồn tại không
        csv_file = 'chuyen_khoan.csv'
        if not os.path.exists(csv_file):
            logger.error(f"❌ CSV file not found: {csv_file}")
            return False
        
        # Khởi tạo MongoDB service
        mongo_service = MongoDBService()
        
        # Import dữ liệu
        imported_count = mongo_service.import_csv_to_mongodb(csv_file)
        
        if imported_count > 0:
            logger.info(f"✅ Successfully imported {imported_count} records")
            return True
        else:
            logger.error("❌ No records imported")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error importing data: {e}")
        return False

def test_search_functionality():
    """Test chức năng tìm kiếm"""
    try:
        logger.info("Testing search functionality...")
        
        mongo_service = MongoDBService()
        
        # Test tìm kiếm cơ bản
        results = mongo_service.search_transactions()
        logger.info(f"Total records in database: {len(results)}")
        
        if len(results) > 0:
            logger.info("✅ Search functionality working")
            logger.info(f"Sample record: {results[0]}")
            return True
        else:
            logger.warning("⚠️ No records found in database")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error testing search: {e}")
        return False

def test_statistics():
    """Test chức năng thống kê"""
    try:
        logger.info("Testing statistics functionality...")
        
        mongo_service = MongoDBService()
        
        # Lấy thống kê
        stats = mongo_service.get_statistics()
        logger.info(f"Statistics: {stats}")
        
        if stats:
            logger.info("✅ Statistics functionality working")
            return True
        else:
            logger.warning("⚠️ No statistics available")
            return False
            
    except Exception as e:
        logger.error(f"❌ Error testing statistics: {e}")
        return False

def main():
    """Main function để chạy tất cả tests"""
    logger.info("🚀 Starting MongoDB tests...")
    
    tests = [
        ("MongoDB Connection", test_mongodb_connection),
        ("Data Import", test_import_data),
        ("Search Functionality", test_search_functionality),
        ("Statistics", test_statistics)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        logger.info(f"\n{'='*50}")
        logger.info(f"Running test: {test_name}")
        logger.info(f"{'='*50}")
        
        try:
            result = test_func()
            results.append((test_name, result))
            
            if result:
                logger.info(f"✅ {test_name}: PASSED")
            else:
                logger.error(f"❌ {test_name}: FAILED")
                
        except Exception as e:
            logger.error(f"❌ {test_name}: ERROR - {e}")
            results.append((test_name, False))
    
    # Tổng kết kết quả
    logger.info(f"\n{'='*50}")
    logger.info("TEST SUMMARY")
    logger.info(f"{'='*50}")
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASSED" if result else "❌ FAILED"
        logger.info(f"{test_name}: {status}")
    
    logger.info(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        logger.info("🎉 All tests passed! MongoDB integration is working correctly.")
    else:
        logger.error("⚠️ Some tests failed. Please check the configuration and try again.")
    
    return passed == total

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1) 