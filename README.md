# Lan Tỏa Hạt Mầm - Sowing Seeds Network

Ứng dụng PWA/Web App (Mobile-first) dùng để lan tỏa việc tốt, gieo mầm hạt giống cộng đồng thông qua hệ thống định danh bảo mật (Nickname & Avatar) và cơ chế mời gọi giới hạn (Referral).

## 🚀 Tính năng nổi bật

1. **Định danh Hạt Mầm**: Đăng ký bằng biệt danh (Nickname) và lựa chọn các Avatar hoạt họa tinh tế sẵn có. Hệ thống tự cấp mã giới thiệu riêng (Referral Code) kèm mã QR mời gọi.
2. **Luật Giới Hạn 3 Người**: Mỗi hạt mầm tham gia chỉ được phép mời trực tiếp tối đa 3 người khác (F1), kiểm soát chặt chẽ tốc độ và tính cam kết của mạng lưới.
3. **Cơ Chế Cây Lan Tỏa & Gamification (Luật 10 Người)**:
   - Hệ thống đệ quy tự động tính toán kích thước cây lan tỏa.
   - Khi cây đạt đủ **10 thành viên (nodes)**, cây trưởng thành và hoàn thiện.
   - Hệ thống gọi **Gemini AI** để chọn ngẫu nhiên một Cây Cổ Thụ nổi tiếng trên thế giới (Baobab, Sequoia, Sồi cổ thụ...) để đặt tên và cấp hình ảnh chiến tích cho cây.
   - Tạo **Icon Chiến Tích** lưu giữ tên cây cổ thụ và danh sách thiết bị (`visitorId`) đóng góp.
   - **Tự hủy dọn dẹp cơ sở dữ liệu**: Để bảo vệ môi trường cơ sở dữ liệu và tối ưu dung lượng, hệ thống tự động xóa toàn bộ nội dung lời nhắn/hình ảnh chi tiết của cây cũ sau khi hoàn tất.
4. **Chu Kỳ Mới cho Người Thứ 11**: Người thứ 11 quét mã từ người thứ 10 (cây cũ đã đầy) sẽ nhận được thông báo: *"Cây cũ đã hoàn thiện! Bạn được trao một Hạt Mầm Khởi Nguyên mới"* và tự động trở thành gốc của một cây mới kích thước 1/10.
5. **Khu Rừng Lan Tỏa & Huy Hiệu**:
   - Nơi trưng bày các cây cổ thụ đã hoàn thiện của cộng đồng.
   - Bộ lọc **"Dấu Ấn Của Tôi"** giúp sáng lên những cây cổ thụ mà thiết bị hiện tại đã từng góp sức gieo mầm (so khớp `visitorId`), làm mờ đi các cây khác.
   - Hệ thống huy hiệu danh hiệu mở khóa tự động theo mốc: 5, 10, 20, 50, 100, 200, 500 cây đóng góp.
6. **Kiểm Duyệt & Chấm Điểm AI Gemini**:
   - Sử dụng mô hình `gemini-1.5-flash` và chế độ JSON để lọc spam, quảng cáo, từ chối các hành động việc tốt hư cấu.
   - Chấm điểm chất lượng việc tốt theo thang điểm 1-10, phân loại danh mục hoạt động, và đưa ra lời khuyên ngắn gọn cho F0.

---

## 🛠️ Stack Công Nghệ

- **Frontend**: React (Vite), CSS Custom (60-30-10 Mint Theme), Lucide Icons, Canvas Confetti.
- **Backend**: Node.js, Express, JWT, Multer (lưu trữ ảnh cục bộ/Cloudinary).
- **Database**: MongoDB (Mongoose).
- **AI**: Google Gemini API.

---

## 📂 Cấu Trúc Dự Án

```text
sowing-seeds/
├── backend/
│   ├── config/
│   │   └── db.js            # Kết nối MongoDB
│   ├── controllers/
│   │   ├── authController.js # Đăng ký/đăng nhập, kiểm soát referral & gom cây
│   │   ├── deedController.js # Quản lý việc tốt, tích hợp Gemini AI kiểm duyệt
│   │   └── treeController.js # Phân tích phả hệ đệ quy, khu rừng & huy hiệu
│   ├── middleware/
│   │   └── authMiddleware.js # Xác thực token JWT
│   ├── models/
│   │   ├── User.js          # Sơ đồ Người dùng (Referral, VisitorId, v.v.)
│   │   ├── Deed.js          # Sơ đồ Việc tốt & Điểm số AI
│   │   ├── Tree.js          # Sơ đồ Cây lan tỏa (Active/Completed)
│   │   └── Trophy.js        # Sơ đồ lưu nhẹ Icon Chiến Tích
│   ├── routes/
│   │   └── api.js           # Định tuyến API & Endpoint upload ảnh
│   ├── services/
│   │   └── geminiService.js # Tích hợp Gemini API (Spam, Score, Insight, Cây)
│   ├── test-flow.js         # Kịch bản kiểm thử API tự động (11 người)
│   ├── server.js            # Bootstrapper Server chính
│   └── .env                 # Cấu hình biến môi trường backend
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── TreeMap.jsx  # Vẽ cây phả hệ đệ quy kết nối bằng CSS
│   │   ├── App.jsx          # SPA chứa logic Tabs, Form báo cáo, Khu rừng
│   │   ├── index.css        # Hệ thống CSS 60-30-10 & Micro-animations
│   │   └── main.jsx         # Điểm khởi chạy React
│   ├── index.html
│   └── vite.config.js       # Proxy cấu hình API sang port 5000
└── README.md
```

---

## ⚙️ Hướng Dẫn Cài Đặt & Chạy Thử

### 1. Cấu hình biến môi trường (Backend)
Mở file `backend/.env` và thiết lập các giá trị:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/sowing_seeds # Hoặc đường dẫn Atlas của bạn
JWT_SECRET=SECRET_SOWING_SEEDS_123
GEMINI_API_KEY=YOUR_GEMINI_API_KEY # Dán API Key Gemini của bạn vào đây
```
*(Nếu không cung cấp `GEMINI_API_KEY` hoặc giữ nguyên mặc định, hệ thống sẽ chạy ở chế độ Mock để bạn vẫn có thể kiểm thử toàn bộ luồng chức năng mượt mà).*

### 2. Khởi chạy Backend Server
Mở terminal tại thư mục `backend/` và chạy:
```bash
npm run dev
# Hoặc chạy trực tiếp: node server.js
```
Server sẽ lắng nghe trên cổng `http://localhost:5000`.

### 3. Khởi chạy Frontend
Mở một terminal mới tại thư mục `frontend/` và chạy:
```bash
npm run dev
```
Mở trình duyệt truy cập `http://localhost:5173`. Giao diện được cấu hình giả lập Mobile-first, bạn nên bật F12 chọn chế độ hiển thị điện thoại di động để có trải nghiệm tối ưu nhất.

### 4. Chạy kịch bản kiểm thử API tự động (11 người)
Nếu máy bạn đã chạy MongoDB cục bộ, bạn có thể kiểm thử logic gom cây 10 người, tự hủy và tách cây của người thứ 11 bằng cách mở terminal tại thư mục `backend/` và chạy:
```bash
node test-flow.js
```
Kết quả kiểm thử chi tiết sẽ được xuất ra file `backend/verification_results.txt`.
