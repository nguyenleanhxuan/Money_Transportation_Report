# Hướng dẫn tích hợp MongoDB Atlas

## Tổng quan

Dự án Sao Kê đã được tích hợp với MongoDB Atlas để cải thiện hiệu suất và khả năng mở rộng. Hệ thống sử dụng MongoDB Atlas làm cơ sở dữ liệu chính.

## Cài đặt

### 1. Cài đặt dependencies

```bash
cd sao-ke-be
pip install -r requirements.txt
```

### 2. Cấu hình MongoDB Atlas

#### Bước 1: Tạo MongoDB Atlas Cluster

1. Truy cập [MongoDB Atlas](https://cloud.mongodb.com)
2. Đăng ký tài khoản hoặc đăng nhập
3. Tạo cluster mới (Free tier được khuyến nghị)
4. Chọn cloud provider và region gần nhất

#### Bước 2: Tạo Database User

1. Vào tab "Database Access"
2. Click "Add New Database User"
3. Tạo username và password
4. Chọn "Read and write to any database"
5. Click "Add User"

#### Bước 3: Cấu hình Network Access

1. Vào tab "Network Access"
2. Click "Add IP Address"
3. Chọn "Allow Access from Anywhere" (0.0.0.0/0) cho development
4. Click "Confirm"

#### Bước 4: Lấy Connection String

1. Vào tab "Database"
2. Click "Connect"
3. Chọn "Connect your application"
4. Copy connection string

### 3. Cập nhật cấu hình

Tạo file `.env` trong thư mục `sao-ke-be`:

```env
# MongoDB Atlas Configuration
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE=saoke_db
MONGODB_COLLECTION=transactions

# Flask Configuration
FLASK_ENV=development
FLASK_DEBUG=True
PORT=10000
```

**Lưu ý**: Thay thế `your_username`, `your_password`, và `your_cluster` bằng thông tin thực tế của bạn.

## Sử dụng

### 1. Test kết nối MongoDB

```bash
cd sao-ke-be
python test_mongodb.py
```

Script này sẽ:

- Test kết nối MongoDB
- Import dữ liệu từ CSV vào MongoDB
- Test chức năng tìm kiếm
- Test chức năng thống kê

### 2. Import dữ liệu vào MongoDB

#### Cách 1: Sử dụng API

```bash
curl -X POST http://localhost:10000/api/import-mongodb
```

#### Cách 2: Sử dụng script test

```bash
python test_mongodb.py
```

### 3. Sử dụng MongoDB trong API

#### Tìm kiếm với MongoDB

```bash
# Tìm kiếm sử dụng MongoDB
curl "http://localhost:10000/api/query?name=Nguyen"
```

#### Thống kê với MongoDB

```bash
# Thống kê từ MongoDB
curl "http://localhost:10000/api/stats"
```

### 4. Kiểm tra trạng thái

```bash
# Kiểm tra trạng thái tổng thể
curl http://localhost:10000/api/health

# Kiểm tra trạng thái MongoDB
curl http://localhost:10000/api/mongodb-status
```

## API Endpoints mới

### 1. Import MongoDB

- **URL**: `/api/import-mongodb`
- **Method**: `POST`
- **Description**: Import dữ liệu từ CSV vào MongoDB
- **Response**:

```json
{
  "message": "Đã import 1000 records vào MongoDB thành công",
  "imported_count": 1000
}
```

### 2. MongoDB Status

- **URL**: `/api/mongodb-status`
- **Method**: `GET`
- **Description**: Kiểm tra trạng thái kết nối MongoDB
- **Response**:

```json
{
  "status": "connected",
  "database": "saoke_db",
  "collection": "transactions",
  "total_documents": 1000
}
```

### 3. Query

- **URL**: `/api/query`
- **Method**: `GET`
- **Parameters**:
  - Các tham số tìm kiếm (name, content, dateFrom, dateTo, creditFrom, creditTo, debitFrom, debitTo)

### 4. Stats

- **URL**: `/api/stats`
- **Method**: `GET`
- **Description**: Lấy thống kê từ MongoDB

### 5. Enhanced Health Check

- **URL**: `/api/health`
- **Method**: `GET`
- **Response**:

```json
{
  "status": "healthy",
  "message": "Service đang hoạt động bình thường",
  "csv_service": {
    "available": true,
    "data_loaded": true
  },
  "mongodb_service": {
    "available": true,
    "status": "connected",
    "database": "saoke_db",
    "collection": "transactions",
    "total_documents": 1000
  }
}
```

## Troubleshooting

### 1. Lỗi kết nối MongoDB

```
Error: ConnectionFailure
```

**Giải pháp**:

- Kiểm tra connection string trong file `.env`
- Đảm bảo username và password đúng
- Kiểm tra Network Access trong MongoDB Atlas
- Đảm bảo cluster đang hoạt động

### 2. Lỗi authentication

```
Error: Authentication failed
```

**Giải pháp**:

- Kiểm tra username và password
- Đảm bảo user có quyền read/write
- Thử tạo user mới trong MongoDB Atlas

### 3. Lỗi timeout

```
Error: ServerSelectionTimeoutError
```

**Giải pháp**:

- Kiểm tra kết nối internet
- Kiểm tra firewall
- Thử tăng timeout trong config

### 4. Lỗi import dữ liệu

```
Error: No records imported
```

**Giải pháp**:

- Kiểm tra file CSV có tồn tại không
- Kiểm tra format file CSV
- Kiểm tra encoding của file (phải là UTF-8)

## Performance

### MongoDB

- **Ưu điểm**: Nhanh hơn, có index, scalable, hỗ trợ query phức tạp
- **Nhược điểm**: Cần setup MongoDB Atlas

## Monitoring

### Logs

Tất cả hoạt động MongoDB được log với level INFO:

```
2024-01-01 12:00:00 - services.mongodb_service - INFO - Kết nối MongoDB Atlas thành công!
2024-01-01 12:00:01 - services.mongodb_service - INFO - Đã import 1000 records vào MongoDB
```

### Metrics

- Số lượng documents trong collection
- Thời gian query
- Trạng thái kết nối

## Security

### Best Practices

1. Sử dụng environment variables cho sensitive data
2. Không commit file `.env` vào git
3. Sử dụng strong password cho database user
4. Giới hạn IP access trong production
5. Enable MongoDB Atlas security features

### Environment Variables

```env
# Production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE=saoke_prod
MONGODB_COLLECTION=transactions

# Development
MONGODB_URI=mongodb+srv://dev_user:dev_pass@cluster.mongodb.net/?retryWrites=true&w=majority
MONGODB_DATABASE=saoke_dev
MONGODB_COLLECTION=transactions
```

## Import dữ liệu

### Bước 1: Backup dữ liệu CSV

```bash
cp chuyen_khoan.csv chuyen_khoan_backup.csv
```

### Bước 2: Import vào MongoDB

```bash
curl -X POST http://localhost:10000/api/import-mongodb
```

### Bước 3: Verify dữ liệu

```bash
curl "http://localhost:10000/api/stats"
```

### Bước 4: Test functionality

```bash
curl "http://localhost:10000/api/query"
```

## Support

Nếu gặp vấn đề, hãy:

1. Kiểm tra logs trong console
2. Chạy script test: `python test_mongodb.py`
3. Kiểm tra trạng thái: `curl http://localhost:10000/api/health`
4. Tham khảo MongoDB Atlas documentation
