# Sao Kê Frontend

Frontend React cho hệ thống tra cứu sao kê chuyển khoản, được xây dựng với Material-UI và các tính năng UX hiện đại.

## Cấu trúc dự án

```
sao-ke-fe/
├── public/                 # Static files
├── src/
│   ├── components/         # React components
│   │   ├── Header.js      # Header component
│   │   ├── SearchForm.js  # Search form with validation
│   │   ├── ResultsTable.js # Results table with pagination
│   │   └── Toast.js       # Toast notifications
│   ├── App.js             # Main App component
│   ├── index.js           # Entry point
│   └── index.css          # Global styles
├── package.json           # Dependencies
└── README.md             # This file
```

## Tính năng

### ✨ **Giao diện hiện đại**

- Material-UI design system
- Responsive design cho mobile và desktop
- Theme màu đỏ phù hợp với chủ đề từ thiện

### 🔍 **Tìm kiếm nâng cao**

- Form validation với thông báo lỗi rõ ràng
- Tìm kiếm theo tên người gửi, nội dung, số tiền
- Loading states và error handling

### 📊 **Hiển thị kết quả**

- Bảng kết quả với phân trang (20 items/page)
- Format tiền tệ VND
- Format ngày giờ Việt Nam
- Export kết quả ra file CSV
- Hover effects và visual feedback

### 🔔 **Thông báo**

- Toast notifications cho thành công/lỗi
- Auto-hide sau 6 giây
- Phân loại theo severity (success, error, warning, info)

### 🚀 **Performance**

- Component tách nhỏ, dễ maintain
- Lazy loading và optimization
- Error boundaries và timeout handling

## Cài đặt

### Yêu cầu hệ thống

- Node.js 14+
- npm hoặc yarn

### Bước 1: Cài đặt dependencies

```bash
npm install
```

### Bước 2: Cấu hình environment

Tạo file `.env` trong thư mục gốc:

```env
REACT_APP_API_URL=https://transation-report.onrender.com
```

### Bước 3: Chạy ứng dụng

```bash
npm start
```

Ứng dụng sẽ chạy tại `http://localhost:3000`

## Deployment

### Vercel Deployment

Ứng dụng đã được cấu hình để deploy trên Vercel:

1. **Push code lên GitHub**
2. **Connect với Vercel**
3. **Deploy tự động**

Cấu hình Vercel đã có trong file `vercel.json`:

- Static file serving
- CORS headers cho manifest.json
- SPA routing

### Build Production

```bash
npm run build
```

Build files sẽ được tạo trong thư mục `build/`

## Sử dụng

### 1. Tìm kiếm giao dịch

- Nhập tên người gửi trong trường "Tên người gửi"
- Nhập nội dung giao dịch trong trường "Nội dung giao dịch"
- Nhập khoảng tiền trong các trường "Credit" hoặc "Debit"
- Nhấn "Tìm kiếm" để thực hiện tìm kiếm

### 2. Xem kết quả

- Kết quả hiển thị trong bảng với phân trang
- Sử dụng nút phân trang để xem thêm kết quả
- Hover vào dòng để highlight

### 3. Export dữ liệu

- Nhấn nút download (📥) để xuất kết quả ra file CSV
- File sẽ được tải về với tên `sao_ke_YYYY-MM-DD.csv`

### 4. Xóa form

- Nhấn nút "Xóa" để reset tất cả trường tìm kiếm

## Validation

### Form validation

- Ít nhất một trường phải được nhập
- Số tiền "Từ" phải nhỏ hơn số tiền "Đến"
- Hiển thị thông báo lỗi rõ ràng

### API validation

- Timeout 10 giây cho mỗi request
- Xử lý các lỗi network, server, và validation
- Thông báo lỗi thân thiện với người dùng

## Cấu hình

### Environment Variables

- `REACT_APP_API_URL`: URL của backend API (mặc định: http://localhost:10000)

### Customization

- Thay đổi theme màu trong `App.js`
- Điều chỉnh số items per page trong `ResultsTable.js`
- Tùy chỉnh timeout trong `App.js`

## Troubleshooting

### Lỗi kết nối API

- Kiểm tra backend có đang chạy không
- Kiểm tra URL trong `.env` file
- Kiểm tra CORS configuration ở backend

### Lỗi build

- Xóa `node_modules` và `package-lock.json`
- Chạy `npm install` lại
- Kiểm tra version Node.js

### Performance issues

- Kiểm tra network tab trong DevTools
- Xem có request nào bị timeout không
- Kiểm tra size của file CSV ở backend

## Development

### Cấu trúc component

- **Header**: Logo và title
- **SearchForm**: Form tìm kiếm với validation
- **ResultsTable**: Bảng kết quả với pagination
- **Toast**: Thông báo popup

### State management

- Sử dụng React hooks (useState, useEffect)
- Props drilling cho communication giữa components
- Local state cho form validation

### Styling

- Material-UI components
- Custom sx props cho styling
- Responsive design với Grid system

## Deployment

### Build production

```bash
npm run build
```

### Deploy to Vercel

1. Push code lên GitHub
2. Connect repository với Vercel
3. Set environment variables
4. Deploy

### Environment variables cho production

```env
REACT_APP_API_URL=https://your-backend-domain.com
```

## Contributing

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## License

MIT License
