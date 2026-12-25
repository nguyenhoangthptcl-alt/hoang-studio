/**
 * =========================================================================
 * CẤU HÌNH FIREBASE CHO HOANG STUDIO (Gói Spark - Miễn phí vĩnh viễn)
 * =========================================================================
 *
 * HƯỚNG DẪN CÀI ĐẶT NHANH (3 phút):
 * 1. Truy cập https://console.firebase.google.com/ bằng email: nguyenhoang.gvcn@gmail.com
 * 2. Bấm "Add project" -> Đặt tên: hoang-studio -> Tạo project.
 * 3. Vào mục "Firestore Database" -> "Create database" -> Chọn vị trí asia-southeast1 (Singapore).
 * 4. Vào mục "Authentication" -> "Sign-in method" -> Bật "Google" (và/hoặc "Email/Password").
 *    Lưu ý: Vào tab "Settings" -> "Authorized domains" -> Thêm tên miền GitHub Pages của thầy
 *    (ví dụ: ten-github.github.io) để đăng nhập Google hoạt động.
 * 5. Vào Project Settings (biểu tượng bánh răng) -> Mục "Your apps" -> Chọn Web (</>) -> Copy firebaseConfig
 *    và dán đè vào đối tượng FIREBASE_CONFIG bên dưới.
 *
 * LƯU Ý: Khi chưa dán cấu hình (để nguyên chữ "YOUR_..."), website sẽ tự động
 * chạy ở CHẾ ĐỘ DÙNG THỬ (LocalStorage) để thầy trải nghiệm đầy đủ mọi tính năng!
 */

export const STUDIO_INFO = {
  brandName: "HOANG STUDIO",
  ownerName: "Nguyễn Văn Hoàng",
  ownerEmail: "nguyenhoang.gvcn@gmail.com",
  // Chỉ duy nhất email này được phép thêm / sửa / xóa bài đăng trong trang Quản trị
  adminEmail: "nguyenhoang.gvcn@gmail.com"
};

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyABxXsgGcitpZmpPcIfYRSxuV3dZdLn0o8",
  authDomain: "hoang-studio.firebaseapp.com",
  projectId: "hoang-studio",
  storageBucket: "hoang-studio.firebasestorage.app",
  messagingSenderId: "393103484688",
  appId: "1:393103484688:web:92ee8d7de9d8a344cbe795",
  measurementId: "G-MK8QP5M1EX"
};

export function isFirebaseConfigured() {
  return (
    Boolean(FIREBASE_CONFIG.apiKey) &&
    !FIREBASE_CONFIG.apiKey.startsWith("YOUR_") &&
    Boolean(FIREBASE_CONFIG.projectId) &&
    !FIREBASE_CONFIG.projectId.startsWith("YOUR_")
  );
}
