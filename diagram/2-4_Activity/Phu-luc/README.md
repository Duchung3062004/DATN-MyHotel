# Biểu đồ hoạt động bổ sung trong Phụ lục 2

Mở **MyHotel-Phu-luc-Activity.drawio** bằng diagrams.net để xem cả năm trang. Mỗi XML là một hình riêng; thư mục **Hinh** chứa ảnh PNG và SVG đã thay vào báo cáo.

| Hình | Tệp XML | Nội dung |
| --- | --- | --- |
| PL2.5 | 08-activity-dang-nhap.xml | Đăng nhập bằng email, mật khẩu |
| PL2.6 | 11-activity-huy-booking.xml | Hủy booking từ giao diện quản trị qua DELETE |
| PL2.7 | 12-activity-danh-gia.xml | Tạo và cập nhật đánh giá |
| PL2.8 | 13-activity-quan-ly-kho.xml | Nhập hàng IN và xuất PRODUCT cho booking |
| PL2.9 | 15-activity-quan-ly-voucher.xml | Thêm và sửa voucher |

Style dùng lại bộ hình mục 2.4: làn dọc tác nhân và Hệ thống MyHotel, hành động bo góc màu xám nhạt, hình thoi điều kiện, hình tròn đen bắt đầu và hình tròn kép kết thúc. Không dùng thanh fork/join cho các nhánh loại trừ nhau.

Nguồn đối chiếu: frontend/src/pages/auth/login; customer/my-bookings; admin/booking; admin/supplies; admin/vouchers; backend/src/modules/auth, bookings, reviews, booking-charges, inventory-transactions, vouchers; các middleware và bản dịch tiếng Việt tương ứng.

Luồng khách hàng hủy bằng PUT khác với DELETE trên hình PL2.6. Hoàn tiền trên hình là bản ghi REFUND nội bộ, không phải hoàn tiền tự động tại cổng. Payload tạo review của trang khách hiện thiếu userId trong khi validator yêu cầu; backend chưa kiểm tra đủ chủ sở hữu và trạng thái lưu trú. Mỗi dòng nhập hàng có transaction riêng, nên lỗi dòng sau không hoàn tác dòng trước. Những khác biệt này được ghi chú dưới hình trong báo cáo, không sửa source code trong lần cập nhật này.
