# Lược đồ cơ sở dữ liệu mục 2.7

Bốn diagram đã được tạo riêng trên dbdiagram.io. Mỗi diagram chứa toàn bộ DBML; các bảng ngoài phạm vi hình được comment bằng /* ... */, các Ref tới bảng đang ẩn được comment bằng //. Không có dữ liệu tài khoản, giao dịch hay thông tin kết nối được đưa lên trang.

- [MyHotel 2.7.1 - Tài khoản và nhân viên](https://dbdiagram.io/d/MyHotel-2-7-1-Tai-khoan-va-nhan-vien-6ae0ddaded134e407e21f096) — 4 bảng hiển thị, 35 trường; tệp `01-tai-khoan-nhan-vien.dbml`.
- [MyHotel 2.7.2 - Đặt phòng và phòng](https://dbdiagram.io/d/MyHotel-2-7-2-DJat-phong-va-phong-6ae0de1caac330141038eb1a) — 6 bảng hiển thị, 73 trường; tệp `02-phong-dat-phong.dbml`.
- [MyHotel 2.7.3 - Xử lý phòng và đặt phòng](https://dbdiagram.io/d/MyHotel-2-7-3-Xu-ly-phong-va-djat-phong-6ae0de7aed134e407e22022b) — 9 bảng hiển thị, 93 trường; tệp `03-xu-ly-don-dich-vu-kho.dbml`.
- [MyHotel 2.7.4 - Thanh toán và đánh giá](https://dbdiagram.io/d/MyHotel-2-7-4-Thanh-toan-va-djanh-gia-6ae0ded1ed134e407e22089b) — 4 bảng hiển thị, 47 trường; tệp `04-thanh-toan-danh-gia.dbml`.

Nguồn đầy đủ: **MyHotel-full.dbml** gồm 18 bảng, 184 trường, 30 khóa ngoại. Cấu trúc được lấy từ các migrations theo thứ tự, kể cả bookingChargeId được bổ sung sau vào inventory_transactions, rồi đối chiếu với 18 Models. Không kết nối hoặc sửa cơ sở dữ liệu thật. schema.json lưu cấu trúc trường, chỉ mục, khóa ngoại và SHA256 của source.

Các DBML giữ kiểu dữ liệu, cho phép NULL, giá trị mặc định, khóa chính, chỉ mục duy nhất, chỉ mục ghép và hành động ON DELETE/ON UPDATE. UUID của Sequelize/MySQL được thể hiện bằng char(36); DATE là datetime, DATEONLY là date. Enum được khai báo đủ các giá trị trong phần đầu DBML. Quan hệ tùy chọn dùng >? theo cú pháp dbdiagram hiện tại.

User.email, Payment.transactionRef, Review.bookingId có ràng buộc duy nhất; hotel_staffs và hotel_items có khóa ghép duy nhất như migration. Chỉ mục (hotelId, number) của rooms không duy nhất; RoomService kiểm tra số phòng đang hoạt động. Khác biệt unique trong khai báo Model Payment.transactionRef và migration tương đương về hiệu lực vì migration tạo unique index riêng.

Nhóm 2.7.3 chứa dữ liệu phục vụ xử lý đơn và khoản phát sinh: booking_charges, hotel_items, supply_items, inventories, inventory_transactions, expense_vouchers; users, hotels, bookings được lặp lại để theo dõi liên kết. Các lớp Service không được tạo thành bảng và phương thức không được thêm thành cột CSDL.

Theo yêu cầu mới nhất, người dùng tự chụp và chèn bốn ảnh vào báo cáo. Đợt này không thay đổi file Bao_cao hoặc file final. Các tệp XML cũ được giữ nguyên để không làm sai liên kết trong bản Word hiện tại.
