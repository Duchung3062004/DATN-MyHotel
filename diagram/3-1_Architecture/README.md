# Hình 3.1 Sơ đồ kiến trúc hệ thống MyHotel

- `06-kien-truc-he-thong.xml`: XML mở trực tiếp trong diagrams.net.
- `MyHotel-3-1-Architecture.drawio`: cùng sơ đồ với phần mở rộng drawio.
- `Hinh/Hinh-3-1-kien-truc-he-thong.png`: ảnh rõ nét để chèn báo cáo.
- `Hinh/Hinh-3-1-kien-truc-he-thong.svg`: ảnh vector.

Mở diagrams.net, chọn **File → Open From → Device** và chọn XML hoặc drawio. Các khối, nhãn và đường nối đều là đối tượng riêng để chỉnh sửa.

Sơ đồ dùng bố cục dọc, frontend xanh nhạt, backend vàng nhạt, các thành phần màu xám và MySQL dạng hình trụ theo ảnh mẫu. Hai dịch vụ bên ngoài là VNPay Sandbox và Google Gemini API.

Nguồn đối chiếu:

- `frontend/package.json`, `frontend/src/utils/http.js`: React, Vite, Ant Design, Tailwind CSS, Axios REST/JSON và Bearer JWT.
- `backend/src/app/{app,server,start}.js`, `backend/src/routes/index.js`: máy chủ Express và định tuyến REST.
- `backend/src/middlewares/auth.middleware.js`, `backend/src/modules/auth/auth.service.js`: JWT, kiểm tra quyền và Bcrypt.
- `backend/src/config/sequelize.js`, các Model và Service: Sequelize, mysql2, MySQL và transaction.
- `backend/src/modules/vnpay/`: tạo URL ký số, xử lý Return/IPN; trình duyệt chuyển đến VNPay theo URL trả về. Đường hai chiều trong hình biểu diễn quan hệ tích hợp, không khẳng định backend gọi REST API của VNPay khi tạo URL.
- `backend/src/modules/assistant/{assistant.service,gemini.client}.js`: gọi Gemini qua HTTPS và function calling, đọc dữ liệu qua các công cụ nội bộ.

Không đưa Socket.IO hoặc Redis vào kiến trúc đang sử dụng: các gói có trong dependencies nhưng chưa có khởi tạo hoặc sử dụng trong `backend/src` và `frontend/src` khi đối chiếu. Không có bảng User/Post/Task/Chat của dự án mẫu trong cơ sở dữ liệu MyHotel.

Lần chỉnh sửa này chỉ cập nhật bộ sơ đồ; không sửa các file DOCX. `build_architecture.py` sinh XML và SVG từ cùng bộ tọa độ.
