# Biểu đồ lớp mục 2.6

Bộ đang dùng trong báo cáo là **MyHotel-2-6-Class.drawio**, gồm bốn trang. Mở bằng diagrams.net → File → Open From → Device. Các tệp XML dưới đây là từng trang tách riêng, có thể chỉnh sửa tên lớp, từng trường, phương thức và đường liên kết. Thư mục Hinh chứa SVG và PNG khớp với ảnh trong Word.

| Mục trong báo cáo | Tệp XML | Nội dung |
| --- | --- | --- |
| 2.6.1 – Hình 2.15 | 22-class-tai-khoan.xml | Role, User, Hotel, HotelStaff, UserService, HotelStaffService |
| 2.6.2 – Hình 2.16 | 23-class-dat-phong.xml | RoomType, Room, RoomImage, Booking, Voucher, VoucherUsage |
| 2.6.2 – Hình 2.17 | 23b-class-dich-vu-dat-phong.xml | RoomService và BookingService, kèm Room/Booking tham chiếu |
| 2.6.3 – Hình 2.18 | 25-class-danh-gia-thanh-toan.xml | Payment, Review, PaymentService, ReviewService, User/Booking tham chiếu |

Mỗi lớp có ba ngăn: tên, thuộc tính và phương thức. Ký hiệu + thể hiện thành phần công khai; PK là khóa chính, FK là khóa ngoại, UQ là ràng buộc duy nhất. Dấu ? trên thuộc tính chỉ trường cho phép null; trên tham số chỉ tham số có giá trị mặc định. Kiểu String/Decimal giữ độ dài hoặc độ chính xác từ Model. Ngày DATEONLY thể hiện bằng Date, DATE thể hiện bằng DateTime.

Các thuộc tính chung createdAt, updatedAt và deletedAt của các Model được ghi ở chú giải mỗi hình. Các Model khai báo timestamps và paranoid. Nhóm lớp «tham chiếu» rút gọn thuộc tính đã thể hiện đầy đủ ở hình trước. Các giá trị Enum và cấu hình từng trường được lưu trong source-evidence.json.

Ngăn phương thức trên Model chọn ba thao tác được sử dụng trong source: create(data), findByPk(id), update(data). Đây là phương thức kế thừa từ Sequelize.Model, được đánh dấu {ORM}; hai phương thức tĩnh được gạch chân. Danh sách này không liệt kê toàn bộ API kế thừa của Sequelize. Các phương thức xử lý nghiệp vụ được đặt đúng ở lớp Service; sáu Service trong bộ hình thể hiện đủ các phương thức khai báo trong lớp hiện tại. Service không khai báo thuộc tính trạng thái riêng nên ngăn thuộc tính để trống. Không tạo thêm phương thức CRUD, kiểm tra mật khẩu hay khôi phục tài khoản ngoài source.

Đường liền thể hiện quan hệ giữa các Model, với bội số ở hai đầu; đường đứt có mũi tên là phụ thuộc sử dụng của Service. Các hình chỉ nối những quan hệ chính trong nhóm; khóa ngoại qua nhóm khác vẫn được ghi trong thuộc tính và chú thích. Không suy diễn quan hệ thành phần chỉ từ cấu hình CASCADE.

Các điểm đã đối chiếu:

- Role có nhiều User; User và Hotel có thể có nhiều bản ghi HotelStaff. HotelStaff có chỉ mục duy nhất trên cặp (hotelId, userId).
- Room có nhiều RoomImage và Booking. Room.status chỉ có AVAILABLE hoặc LOCK. Kiểm tra số phòng đang sử dụng nằm trong RoomService; không đánh dấu (hotelId, number) là khóa duy nhất của Model.
- Booking có voucherId cho phép null. VoucherUsage.bookingId không có chỉ mục duy nhất nên không ép quan hệ Booking–VoucherUsage thành một–một.
- Booking có nhiều Payment và tối đa một Review. Review.bookingId có chỉ mục duy nhất trong phần options của review.model.js.
- UserService băm mật khẩu khi tạo User; updateUser loại password khỏi dữ liệu cập nhật. Lớp này không có restoreUser.
- BookingService.createBooking có transaction nhưng chưa có khóa phòng/kiểm tra lại lịch trùng khi ghi dữ liệu. Biểu đồ không bổ sung khả năng chưa có này.
- PaymentService có settleVnpayPayment và refundPayment. Helper tính số đã trả chỉ lấy Payment SUCCESS, cộng CHARGE và trừ REFUND; chưa tự chuyển booking PENDING sang CONFIRMED.

Nguồn đối chiếu là các tệp *.model.js, *.service.js trong backend/src/modules, backend/src/models/associations-setup.js và booking-amount.helper.js. source-evidence.json ghi đường dẫn, SHA256, trường và chữ ký phương thức để kiểm tra lại. manifest.json ghi nội dung hiển thị của mỗi hình.

Tệp Phu-luc/24-class-dich-vu-kho.xml được giữ nguyên trong đợt sửa mục 2.6 này.
