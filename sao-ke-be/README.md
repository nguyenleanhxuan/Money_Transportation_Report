# Sao Kê Backend API

Backend API cho hệ thống tra cứu sao kê chuyển khoản, được xây dựng bằng Flask và MongoDB.

## Cấu trúc dự án

```
sao-ke-be/
├── app.py                 # File chính khởi tạo Flask app
├── controllers/           # Chứa các controller xử lý request
│   ├── __init__.py
│   └── controller.py     # API endpoints
├── services/             # Chứa logic nghiệp vụ
│   ├── __init__.py
│   ├── service.py       # Xử lý dữ liệu CSV (legacy)
│   └── mongodb_service.py # Xử lý dữ liệu MongoDB
├── chuyen_khoan.csv     # File dữ liệu giao dịch (để import)
├── requirements.txt     # Các thư viện cần thiết
└── README.md           # File này
```

## Cài đặt

1. **Tạo virtual environment:**

```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
# hoặc
venv\Scripts\activate     # Windows
```

2. **Cài đặt dependencies:**

```bash
pip install -r requirements.txt
```

3. **Chạy server:**

```bash
python app.py
```

Server sẽ chạy tại `http://localhost:10000`

## API Endpoints

### 1. Tìm kiếm giao dịch

**GET** `/api/query`

**Query Parameters:**

- `name` (optional): Tên người gửi
- `amount` (optional): Số tiền (tìm trong credit hoặc debit)
- `content` (optional): Nội dung giao dịch

**Ví dụ:**

```
GET /api/query?name=nguyen&amount=1000000&content=chuyen tien
```

**Response:**

```json
[
  {
    "date_time": "2023-01-01 10:00:00",
    "trans_no": "TXN001",
    "credit": "1000000",
    "debit": "",
    "detail": "Chuyen tien cho Nguyen Van A"
  }
]
```

### 2. Import dữ liệu vào MongoDB

**POST** `/api/import-mongodb`

Import dữ liệu từ file CSV vào MongoDB.

**Response:**

```json
{
  "message": "Đã import 1000 records vào MongoDB thành công",
  "imported_count": 1000
}
```

### 3. Thống kê dữ liệu

**GET** `/api/stats`

Lấy thống kê cơ bản về dữ liệu.

**Response:**

```json
{
  "total_transactions": 1000,
  "total_credit": 50000000,
  "total_debit": 30000000,
  "date_range": {
    "earliest": "2023-01-01",
    "latest": "2023-12-31"
  }
}
```

### 4. Health Check

**GET** `/api/health`

Kiểm tra trạng thái của service.

**Response:**

```json
{
  "status": "healthy",
  "message": "Service đang hoạt động bình thường",
  "data_loaded": true
}
```

## Tính năng

- **Tự động reload dữ liệu:** Khi file CSV thay đổi, dữ liệu sẽ tự động được load lại
- **Tìm kiếm linh hoạt:** Hỗ trợ tìm kiếm theo tên, số tiền, nội dung
- **Xử lý lỗi:** Có logging và error handling chi tiết
- **CORS:** Hỗ trợ cross-origin requests từ frontend
- **Performance:** Sử dụng Pandas để xử lý dữ liệu hiệu quả

## Cấu hình

- **Port:** Mặc định 10000, có thể thay đổi qua environment variable `PORT`
- **CORS:** Hiện tại cho phép `localhost:3000` và `localhost:8000`
- **Debug:** Bật debug mode trong development

## Troubleshooting

1. **Lỗi "Không tìm thấy file CSV":**

   - Đảm bảo file `chuyen_khoan.csv` tồn tại trong thư mục gốc
   - Kiểm tra quyền đọc file

2. **Lỗi import module:**

   - Đảm bảo đã cài đặt đầy đủ dependencies
   - Kiểm tra virtual environment đã được activate

3. **Lỗi CORS:**
   - Kiểm tra domain frontend có trong danh sách allowed origins
   - Cập nhật cấu hình CORS trong `app.py` nếu cần
