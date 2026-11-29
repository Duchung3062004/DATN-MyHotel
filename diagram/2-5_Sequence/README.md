# Biểu đồ tuần tự mục 2.5

Mở **MyHotel-2-5-Sequence.drawio** bằng diagrams.net để xem cả bốn trang. Mỗi XML là một biểu đồ riêng; thư mục Hinh có SVG và PNG dùng trong báo cáo. Phu-luc giữ nguyên các sơ đồ hỗ trợ cũ.

Quy ước theo mẫu: tác nhân hình người, giao diện dùng ký hiệu boundary, các thành phần xử lý và CSDL dùng hình chữ nhật; đường sống nét đứt, thanh thực thi mảnh, lời gọi nét liền và phản hồi nét đứt. Thông điệp được đánh số theo từng sơ đồ. Các khung alt, opt, par và loop thể hiện nhánh, điều kiện tùy chọn, truy vấn song song và vòng lặp.

Đối chiếu source:

- 05: BookingDrawer.jsx, detail-room/hooks.js; bookings/booking.routes.js, booking.validation.js, booking.controller.js, booking.service.js. Làn API gộp route, middleware và Controller. Đọc/ghi lượt voucher chỉ xảy ra khi có voucher; createBooking chưa kiểm tra lại lịch trùng hoặc khóa phòng. Giá và voucher được đọc trong transaction; sau commit service đọc lại booking để trả kết quả.
- 17: Hero.jsx, public/room/hooks.js; rooms/room.validation.js, room.controller.js, room.service.js. Frontend vẫn gửi checkIn/checkOut; API đọc checkinDate/checkoutDate. Truy vấn Room.count và Room.findAll chạy Promise.all. Nhánh lọc lịch yêu cầu đủ cặp ngày chuẩn.
- 18: PaymentPage.jsx, PaymentReturn.jsx, services/paymentService.js; vnpay/vnpay.controller.js; payments/payment-summary.service.js và payment.service.js. getPaymentSummary là hàm được Controller gọi trực tiếp nên sơ đồ ghi rõ tên hàm trên mũi tên đọc dữ liệu. PaymentService.createPayment lưu PENDING; settleVnpayPayment dùng khóa payment và booking, kiểm tra số tiền trước khi kiểm tra trạng thái đã xử lý. Chỉ SUCCESS làm thay đổi số đã trả; booking PENDING không tự chuyển CONFIRMED. Sơ đồ thể hiện luồng có booking và mức tiền hợp lệ; lỗi tạo URL trả về giao diện, lỗi chốt giao dịch rollback và trả mã lỗi. Return redirect tới giao diện; IPN trả mã cho VNPay.
- 20: HotelAssistant.jsx, services/assistantService.js; assistant.routes.js, assistant.service.js, assistant.tools.js, assistant.config.js. Không có AssistantController riêng. Công cụ đọc model Sequelize trực tiếp; không phải gọi lại API phòng. userId do optionalAuth cung cấp. Vòng round từ 0 đến 4, tối đa bốn lượt công cụ; lượt cuối functionCallingConfig dùng NONE. Lịch sử chat đang ở state giao diện; không ghi hội thoại vào CSDL trong luồng này.

Đường dẫn source frontend bắt đầu tại frontend/src; các module backend bắt đầu tại backend/src/modules. Đây là sơ đồ mô tả mã nguồn, không phải biên bản kiểm thử thực tế.

Lưu ý trang tìm phòng: index.jsx/ResultsSection.jsx chưa xử lý riêng trạng thái HTTP 400; http.js không hiện toast mặc định cho mã này. Sơ đồ dừng nhánh lỗi ở phản hồi 400 từ API, không thêm thông báo chưa có trong giao diện.
