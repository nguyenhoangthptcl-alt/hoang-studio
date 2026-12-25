# HOANG STUDIO — Website Giới Thiệu Phần Mềm

Website chính thức của **HOANG STUDIO** — Chủ quản: **Nguyễn Văn Hoàng** (`nguyenhoang.gvcn@gmail.com`).
Thiết kế theo phong cách **Bento Grid + Glassmorphism + Aurora Mesh** hiện đại, hỗ trợ chế độ **Sáng/Tối**, chạy miễn phí 100% trên **GitHub Pages** kết hợp **Firebase Spark Plan** (miễn phí vĩnh viễn).

---

## Tính năng nổi bật

- **Trang chủ (`index.html`)**:
  - Giới thiệu các phần mềm theo dạng thẻ hiện đại, hỗ trợ tìm kiếm nhanh & lọc theo danh mục.
  - Xem chi tiết bài viết ngay trong cửa sổ nổi (Modal) có định dạng đẹp.
  - Thống kê **Tổng lượt truy cập** và **Tổng lượt tải về** theo thời gian thực.
  - Nút tải phần mềm trực tiếp từ **Google Drive** kèm bộ đếm lượt tải cho từng phần mềm.
- **Trang Quản lý bài đăng (`admin.html`)**:
  - Đăng nhập bảo mật bằng tài khoản Google (`nguyenhoang.gvcn@gmail.com`).
  - **Tạo / Sửa / Xóa** bài đăng với đầy đủ: Tiêu đề, Danh mục, Phiên bản, Hình ảnh minh họa (dán link ảnh, link ảnh Google Drive, hoặc tải ảnh từ máy tự động nén nhẹ), Link tải Google Drive, Nội dung bài viết.

---

## Hướng dẫn cài đặt & đưa lên GitHub Pages miễn phí (5 phút)

### Bước 1: Tạo dự án Firebase miễn phí (Gói Spark)
1. Truy cập [Firebase Console](https://console.firebase.google.com/) và đăng nhập bằng Gmail **`nguyenhoang.gvcn@gmail.com`**.
2. Bấm **Add project** -> Đặt tên `hoang-studio` -> Tạo dự án (có thể tắt Google Analytics cho gọn).
3. Ở menu bên trái, vào **Build -> Firestore Database** -> Bấm **Create database** -> Chọn máy chủ **`asia-southeast1` (Singapore)** -> Chọn **Start in production mode** -> Bấm **Create**.
4. Chuyển sang tab **Rules** trong Firestore Database -> Sao chép toàn bộ nội dung tệp [`firestore.rules`](./firestore.rules) dán vào rồi bấm **Publish**.
5. Vào **Build -> Authentication** -> Bấm **Get started** -> Tab **Sign-in method** -> Bật **Google** (và bật thêm **Email/Password** nếu muốn).
6. Vào biểu tượng bánh răng (**Project settings**) -> Kéo xuống mục **Your apps** -> Chọn biểu tượng Web **`</>`** -> Đặt tên `hoang-studio-web` -> Sao chép đoạn `firebaseConfig`.
7. Mở tệp [`js/firebase-config.js`](./js/firebase-config.js) và dán đè thông số vào `FIREBASE_CONFIG`.

### Bước 2: Đưa website lên GitHub Pages miễn phí
1. Tạo một Repository mới trên [GitHub](https://github.com/new) (ví dụ đặt tên là `hoang-studio`, chế độ **Public**).
2. Tải toàn bộ thư mục này lên Repository (bằng Git hoặc bấm **Add file -> Upload files** trên web GitHub).
3. Trong Repository, vào **Settings -> Pages**:
   - Mục **Source**: chọn `Deploy from a branch`.
   - Mục **Branch**: chọn `main` và thư mục `/ (root)` -> Bấm **Save**.
4. Chờ 1 phút, GitHub sẽ cấp đường dẫn miễn phí dạng: `https://<ten-github>.github.io/hoang-studio/`.
5. **Quan trọng:** Quay lại **Firebase Console -> Authentication -> Settings -> Authorized domains** -> Bấm **Add domain** và thêm `<ten-github>.github.io` để chức năng Đăng nhập Google trên trang Quản trị hoạt động!

---

## Mẹo chia sẻ phần mềm trên Google Drive
- Tải file cài đặt (`.zip`, `.exe`, `.rar`...) lên Google Drive của thầy.
- Chuột phải vào file -> **Chia sẻ (Share)** -> Chọn **"Bất kỳ ai có đường liên kết"** (Quyền: **Người xem**).
- Sao chép đường liên kết và dán vào ô **Link tải phần mềm (Google Drive)** trong trang `admin.html`.
