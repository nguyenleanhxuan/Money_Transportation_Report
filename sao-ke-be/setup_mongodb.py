#!/usr/bin/env python3
"""
Script setup MongoDB Atlas cho dự án Sao Kê
"""

import os
import sys
import getpass
from pathlib import Path

def print_banner():
    """In banner chào mừng"""
    print("=" * 60)
    print("🚀 MONGODB ATLAS SETUP - DỰ ÁN SAO KÊ")
    print("=" * 60)
    print()

def print_steps():
    """In các bước setup MongoDB Atlas"""
    print("📋 CÁC BƯỚC SETUP MONGODB ATLAS:")
    print()
    print("1. 🌐 Truy cập MongoDB Atlas:")
    print("   https://cloud.mongodb.com")
    print()
    print("2. 📝 Đăng ký/Đăng nhập tài khoản")
    print()
    print("3. 🏗️ Tạo cluster mới:")
    print("   - Chọn 'Build a Database'")
    print("   - Chọn 'FREE' tier (M0)")
    print("   - Chọn cloud provider (AWS/Google Cloud/Azure)")
    print("   - Chọn region gần nhất")
    print("   - Click 'Create'")
    print()
    print("4. 👤 Tạo Database User:")
    print("   - Vào tab 'Database Access'")
    print("   - Click 'Add New Database User'")
    print("   - Username: nhập username của bạn")
    print("   - Password: nhập password mạnh")
    print("   - Database User Privileges: 'Read and write to any database'")
    print("   - Click 'Add User'")
    print()
    print("5. 🌍 Cấu hình Network Access:")
    print("   - Vào tab 'Network Access'")
    print("   - Click 'Add IP Address'")
    print("   - Chọn 'Allow Access from Anywhere' (0.0.0.0/0)")
    print("   - Click 'Confirm'")
    print()
    print("6. 🔗 Lấy Connection String:")
    print("   - Vào tab 'Database'")
    print("   - Click 'Connect'")
    print("   - Chọn 'Connect your application'")
    print("   - Copy connection string")
    print()

def get_mongodb_config():
    """Lấy thông tin cấu hình MongoDB từ user"""
    print("🔧 NHẬP THÔNG TIN MONGODB ATLAS:")
    print()
    
    # Lấy connection string
    print("📋 Connection String:")
    print("   Format: mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority")
    print("   Ví dụ: mongodb+srv://myuser:mypass@cluster0.tsrgiab.mongodb.net/?retryWrites=true&w=majority")
    print()
    
    connection_string = input("Nhập connection string: ").strip()
    
    if not connection_string:
        print("❌ Connection string không được để trống!")
        return None
    
    # Lấy database name
    database_name = input("Nhập tên database (mặc định: saoke_db): ").strip()
    if not database_name:
        database_name = "saoke_db"
    
    # Lấy collection name
    collection_name = input("Nhập tên collection (mặc định: transactions): ").strip()
    if not collection_name:
        collection_name = "transactions"
    
    return {
        'connection_string': connection_string,
        'database': database_name,
        'collection': collection_name
    }

def create_env_file(config):
    """Tạo file .env với thông tin cấu hình"""
    env_content = f"""# MongoDB Atlas Configuration
MONGODB_URI={config['connection_string']}
MONGODB_DATABASE={config['database']}
MONGODB_COLLECTION={config['collection']}

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
PORT=10000
"""
    
    env_file = Path('.env')
    
    if env_file.exists():
        print(f"⚠️ File .env đã tồn tại!")
        overwrite = input("Bạn có muốn ghi đè không? (y/N): ").strip().lower()
        if overwrite != 'y':
            print("❌ Setup bị hủy!")
            return False
    
    try:
        with open(env_file, 'w', encoding='utf-8') as f:
            f.write(env_content)
        print(f"✅ Đã tạo file .env thành công!")
        return True
    except Exception as e:
        print(f"❌ Lỗi khi tạo file .env: {e}")
        return False

def install_dependencies():
    """Cài đặt dependencies"""
    print("\n📦 CÀI ĐẶT DEPENDENCIES:")
    print()
    
    try:
        import subprocess
        result = subprocess.run([sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt'], 
                              capture_output=True, text=True)
        
        if result.returncode == 0:
            print("✅ Đã cài đặt dependencies thành công!")
            return True
        else:
            print(f"❌ Lỗi khi cài đặt dependencies:")
            print(result.stderr)
            return False
    except Exception as e:
        print(f"❌ Lỗi khi cài đặt dependencies: {e}")
        return False

def test_connection():
    """Test kết nối MongoDB"""
    print("\n🔍 TEST KẾT NỐI MONGODB:")
    print()
    
    try:
        # Import các module cần thiết
        from services.mongodb_service import MongoDBService
        from config import Config
        
        print("Đang kết nối đến MongoDB Atlas...")
        mongo_service = MongoDBService()
        
        status = mongo_service.get_connection_status()
        
        if status['status'] == 'connected':
            print("✅ Kết nối MongoDB thành công!")
            print(f"   Database: {status.get('database')}")
            print(f"   Collection: {status.get('collection')}")
            print(f"   Documents: {status.get('total_documents', 0)}")
            return True
        else:
            print(f"❌ Kết nối MongoDB thất bại: {status}")
            return False
            
    except Exception as e:
        print(f"❌ Lỗi khi test kết nối: {e}")
        return False

def main():
    """Main function"""
    print_banner()
    
    # In các bước setup
    print_steps()
    
    # Hỏi user có muốn tiếp tục không
    continue_setup = input("Bạn đã hoàn thành các bước trên chưa? (y/N): ").strip().lower()
    if continue_setup != 'y':
        print("❌ Setup bị hủy!")
        return
    
    print("\n" + "="*60)
    print("🔧 BẮT ĐẦU CẤU HÌNH")
    print("="*60)
    
    # Lấy thông tin cấu hình
    config = get_mongodb_config()
    if not config:
        return
    
    # Tạo file .env
    if not create_env_file(config):
        return
    
    # Cài đặt dependencies
    if not install_dependencies():
        print("⚠️ Có thể cài đặt dependencies thủ công bằng lệnh:")
        print("   pip install -r requirements.txt")
    
    # Test kết nối
    if test_connection():
        print("\n🎉 SETUP HOÀN THÀNH THÀNH CÔNG!")
        print("\n📋 CÁC BƯỚC TIẾP THEO:")
        print("1. Import dữ liệu vào MongoDB:")
        print("   curl -X POST http://localhost:10000/api/import-mongodb")
        print()
        print("2. Chạy server:")
        print("   python app.py")
        print()
        print("3. Test API:")
        print("   curl http://localhost:10000/api/health")
        print()
        print("4. Sử dụng MongoDB mode trong frontend:")
        print("   - Mở ứng dụng React")
        print("   - Bật toggle 'MongoDB Mode'")
        print("   - Thực hiện tìm kiếm")
    else:
        print("\n⚠️ SETUP CHƯA HOÀN THÀNH!")
        print("Vui lòng kiểm tra lại thông tin cấu hình và thử lại.")

if __name__ == "__main__":
    main() 