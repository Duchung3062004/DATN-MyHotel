# Biểu đồ hoạt động mục 2.4

Mở MyHotel-2-4-Activity.drawio để xem cả 5 sơ đồ; chuyển trang ở thanh dưới. Mỗi tệp XML là một sơ đồ độc lập. Thay đổi nội dung trong diagrams.net rồi xuất lại hình trước khi thay ảnh trong báo cáo.

Các làn dọc chia trách nhiệm giữa tác nhân, hệ thống MyHotel và dịch vụ ngoài. Hình tròn đen là bắt đầu, hình tròn kép là kết thúc một lượt xử lý, hình chữ nhật bo góc là hành động, hình thoi là điều kiện. Hai thanh đậm trong sơ đồ tìm phòng biểu diễn Promise.all cho truy vấn đếm và lấy danh sách, không dùng để gộp hai nhánh loại trừ nhau.

Nguồn đối chiếu:

- 03: frontend/src/pages/public/detail-room/components/BookingDrawer.jsx; backend/src/modules/bookings/booking.service.js.
- 04: frontend/src/pages/staff/booking/components/BookingTable.jsx, RecordPaymentModal.jsx; backend/src/modules/bookings/booking.service.js; backend/src/modules/payments/payment.service.js.
- 09: frontend/src/pages/public/home/components/Hero.jsx; frontend/src/pages/public/room/hooks.js; backend/src/modules/rooms/room.service.js.
- 10: frontend/src/pages/PaymentPage.jsx, PaymentReturn.jsx; backend/src/modules/vnpay/vnpay.controller.js; backend/src/modules/payments/payment.service.js.
- 14: frontend/src/components/assistant/HotelAssistant.jsx; backend/src/modules/assistant/assistant.service.js, assistant.tools.js.

Giới hạn thể hiện trong báo cáo: lịch trống là kết quả tra cứu; chưa có khóa chống đặt trùng khi tạo booking. Frontend cần thống nhất tên tham số ngày với API. Kiểm soát nút trả phòng nằm ở giao diện; backend chưa áp dụng đủ quy tắc chuyển trạng thái. Payment SUCCESS khác trạng thái booking CONFIRMED. Công cụ AI chỉ đọc và số vòng gọi có giới hạn.

Bộ **Phu-luc/MyHotel-Phu-luc-Activity.drawio** chứa 5 biểu đồ hoạt động bổ sung đã vẽ lại cùng style mục 2.4; XML tách riêng và ảnh nằm trong **Phu-luc/Hinh**. Xem Phu-luc/README.md để đối chiếu nguồn và phạm vi từng luồng.
