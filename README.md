# Rạp Cưới & Tổ Chức Sự Kiện Vui Hiền — Website Cao Cấp (Editorial Luxury)

## Khởi chạy nhanh
- **Cách 1 (1 chạm):** Nhấp đúp tệp `Chay-Website-Vui-Hien.bat` trong thư mục dự án.
- **Cách 2 (Terminal / CMD):**
  ```cmd
  npm run dev
  ```
- Truy cập website: `http://localhost:3000`
- Truy cập hệ thống Quản trị CMS: `http://localhost:3000/admin` (Mã PIN mặc định: `2026`)

## Các phân khu chính
1. **Trang chủ (`/`):** Header Glassmorphism, Cinematic Hero Parallax, 3 Nhóm dịch vụ (Hover Preview trên máy tính), Lookbook trượt ngang (GSAP ScrollTrigger), Album Đảo tông Sáng–Tối & Thanh trượt Before/After, Quy trình 4 bước, Cảm nhận gia đình, Công cụ Dự toán chi phí tự động (Smart Quote Estimator), Footer tối & Sticky Call/Zalo.
2. **Dịch vụ (`/dich-vu` & `/dich-vu/[slug]`):** 3 nhóm dịch vụ với Anchor Tabs mượt, 10+ hạng mục chi tiết kèm gợi ý thuê kèm (Cross-sell) và nút tự động thêm vào bảng dự toán.
3. **Thư viện thực tế (`/thu-vien`):** Bộ lọc đa tiêu chí không tải lại trang (Hạng mục, Tông màu, Ngày/Đêm), lưới ảnh Masonry, Before/After Slider và Lightbox kèm nút báo giá Zalo theo mã mẫu.
4. **Gói & Báo giá (`/bao-gia`):** So sánh 4 gói trọn gói, Accordion bảng giá thuê lẻ và liên kết trực tiếp xuống Dự toán tự động.
5. **Về Vui Hiền (`/ve-vui-hien`):** Logo đứng chính thức, câu chuyện thương hiệu, 3 cam kết vàng và đội ngũ tác nghiệp.
6. **Liên hệ & Đặt lịch (`/lien-he`):** Dự toán kèm ghi chú mặt bằng, thông tin kho bãi và nhúng Google Maps.
7. **Admin CMS (`/admin`):** Quản lý khách đăng ký, tải ảnh/video (tự động nén WebP & đóng dấu Watermark VH phía server bằng `sharp`), chỉnh đơn giá dự toán trực tiếp và cập nhật Hotline/Zalo/Bản đồ.
