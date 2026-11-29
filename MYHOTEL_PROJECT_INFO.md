# THÔNG TIN DỰ ÁN MY HOTEL

> Tài liệu được tổng hợp trực tiếp từ mã nguồn frontend `myhotel/` và backend `myhotel-backend/` tại thời điểm rà soát. Những nội dung không có đủ bằng chứng trong code được ghi rõ là chưa xác định; những tính năng mới có giao diện, cấu hình hoặc dependency nhưng chưa có luồng hoàn chỉnh cũng được đánh dấu riêng.

## 1. Tổng quan dự án  ob no

### 1.1. My Hotel dùng để làm gì?

My Hotel là hệ thống đặt phòng và quản lý khách sạn trên web, gồm hai mặt nghiệp vụ:

- Phía khách hàng: tìm khách sạn/phòng, xem thông tin phòng, chọn ngày lưu trú, áp dụng voucher, tạo đặt phòng, thanh toán và theo dõi lịch sử đặt phòng.
- Phía vận hành khách sạn: quản lý khách sạn, loại phòng, phòng, ảnh phòng, đặt phòng, khoản thu/dịch vụ phát sinh, thanh toán, kho, phiếu nhập/xuất, chi phí, voucher, đánh giá, người dùng, nhân viên và báo cáo tổng quan.

Căn cứ trong mã nguồn:

- `myhotel-backend/README.md` mô tả backend API cho các nghiệp vụ người dùng, vai trò, khách sạn, phòng, đặt phòng, thanh toán, tồn kho, voucher và các nghiệp vụ liên quan.
- `myhotel-backend/package.json` có mô tả: `My Hotel Backend API with Node.js, Express, and Sequelize`.
- `myhotel/index.html` mô tả sản phẩm là giải pháp quản lý khách sạn và đặt phòng trực tuyến, hướng tới tối ưu vận hành, chăm sóc khách hàng và doanh thu.
- `myhotel/README.md` hiện vẫn là README mẫu của React + Vite, chưa mô tả riêng cho dự án.
- `myhotel/package.json` không có trường `description`.

### 1.2. Đối tượng người dùng

Các nhóm có thể xác định từ route, role và màn hình:

- **Khách chưa đăng nhập (Guest):** xem trang chủ, danh sách/chi tiết khách sạn và phòng, tìm kiếm, xem trang giới thiệu/liên hệ; phải đăng nhập trước khi hoàn tất đặt phòng.
- **Khách hàng (Customer):** đăng ký/đăng nhập, đặt phòng, thanh toán, xem và hủy đặt phòng, gửi/sửa đánh giá, quản lý hồ sơ cá nhân.
- **Nhân viên khách sạn (Staff):** sử dụng dashboard, quản lý đặt phòng và phòng; trong backend còn có dữ liệu phân công nhân viên theo khách sạn và các thao tác nghiệp vụ kho, khoản thu, chi phí.
- **Quản trị viên (Admin):** quản lý toàn bộ dữ liệu vận hành, danh mục, người dùng, vai trò, voucher và báo cáo.

Lưu ý: frontend có khái niệm `guest`; cơ sở dữ liệu chỉ seed ba vai trò `Admin`, `Staff`, `Customer`. Các vai trò `guard`, `cleaner`, `technician` chỉ xuất hiện trong một middleware backend, không có seed hay màn hình quản trị tương ứng.

### 1.3. Bài toán/nhu cầu hệ thống hướng tới giải quyết

Từ các nghiệp vụ đã cài đặt, hệ thống hướng tới:

- Số hóa luồng tìm phòng, đặt phòng và thanh toán của khách hàng.
- Quản lý tập trung nhiều khách sạn, loại phòng, phòng và lịch đặt phòng.
- Theo dõi doanh thu, trạng thái đặt phòng, công suất phòng và các chỉ số vận hành.
- Gắn dịch vụ/sản phẩm phát sinh vào booking và tự động cập nhật tồn kho.
- Quản lý voucher, chi phí, thanh toán và hoàn tiền trong cùng hệ thống.
- Phân tách giao diện và quyền truy cập theo khách hàng, nhân viên và quản trị viên.

Mục tiêu kinh doanh cụ thể, phân khúc khách sạn, mô hình thu phí và phạm vi triển khai thực tế: **Không xác định được từ code, cần bổ sung thủ công**.

## 2. Công nghệ sử dụng

### 2.1. Frontend

Nguồn đối chiếu chính: `myhotel/package.json`, `vite.config.js`, `tailwind.config.js`, `jsconfig.json`, `src/main.jsx`.

| Nhóm | Công nghệ/thư viện | Vai trò trong dự án |
|---|---|---|
| Nền tảng | React 19.1.1 | Xây dựng giao diện theo component |
| Build/dev server | Vite 7.1.7, `@vitejs/plugin-react` | Build, HMR, dev server; cổng mặc định 5173 |
| UI | Ant Design 5.27.4 | Form, bảng, modal, drawer, thống kê và các control quản trị |
| CSS | Tailwind CSS 4.1.13, Sass, styled-components | Layout/utility, SCSS và CSS-in-JS; Tailwind dùng dark mode theo class |
| Routing | React Router DOM 7.9.2 | Route công khai, auth, customer, staff, admin và route bảo vệ |
| Client state | Redux Toolkit, React Redux, redux-persist | Lưu trạng thái `auth`, `ui`, `condo`; persist xuống `localStorage` |
| Server state | TanStack React Query 5.90.2 | Fetch, cache, invalidate và mutation dữ liệu API |
| HTTP | Axios | Gọi REST API, gắn Bearer token và xử lý lỗi 401 |
| Form/validation | Formik, Yup | Quản lý form và validation ở một số luồng |
| Đa ngôn ngữ | i18next, react-i18next | Tiếng Việt và tiếng Anh; mặc định tiếng Việt |
| Biểu đồ | Recharts | Dashboard doanh thu, trạng thái booking và thống kê |
| Ngày giờ | Day.js | Chọn ngày, định dạng và tính khoảng thời gian |
| Hiệu ứng/thông báo | Framer Motion, React Toastify | Animation và toast |
| Icon | React Icons | Bộ icon giao diện |
| Xuất dữ liệu | xlsx | Xuất danh sách quản trị ra Excel |
| Chống lỗi UI | react-error-boundary | Bắt lỗi render toàn ứng dụng và hiển thị `GenericError` |

Cấu hình đáng chú ý:

- Alias import: `@`, `@constants`, `@components`, `@pages`, `@store`, `@utils`, `@hooks`, `@styles`, `@assets`, `@layouts`, `@router`, `@i18n`.
- `QueryClient` đặt `staleTime` 5 phút, cache 30 phút; không retry lỗi 403/404.
- Axios dùng `VITE_API_URL` hoặc mặc định `/api`.
- Interceptor có gọi `/auth/refresh-token` khi gặp 401, nhưng backend hiện không khai báo endpoint này.
- `.htaccess` hỗ trợ rewrite SPA trên Apache, nén nội dung, header bảo mật và quy tắc cache.

### 2.2. Backend

Nguồn đối chiếu chính: `myhotel-backend/package.json`, `.sequelizerc`, `ecosystem.config.cjs`, mã trong `src/`.

| Nhóm | Công nghệ/thư viện | Vai trò trong dự án |
|---|---|---|
| Runtime | Node.js, ES Modules | Chạy backend JavaScript; quy trình deploy dùng Node 22.19 |
| Web framework | Express 5.1.0 | REST API, middleware, route và callback thanh toán/OAuth |
| ORM | Sequelize 6.37.7, sequelize-cli | Model, association, migration, seeder, transaction |
| Database | MySQL qua `mysql2` | Lưu dữ liệu nghiệp vụ; cấu hình mặc định cổng 3306 |
| Authentication | JSON Web Token, bcrypt | Access token và băm mật khẩu |
| OAuth | Passport, passport-google-oauth20, express-session | Đăng nhập Google OAuth 2.0 |
| Validation | express-validator | Kiểm tra dữ liệu đầu vào ở một số module |
| Thanh toán | Module VNPay tự xây dựng trong `src/utils/vnpay.js` | Tạo URL thanh toán, xác thực return/IPN và cập nhật payment |
| Tiện ích | dotenv, moment, uuid, cors, body-parser | Biến môi trường, ngày giờ, UUID, CORS và body parsing |
| Dependency đã cài nhưng chưa thấy dùng trong `src` | Socket.IO, ioredis, node-cron, winston | Chưa đủ cơ sở để xem là tính năng đã triển khai |
| Kiểm thử/dev | Jest, Nodemon | Test runner và tự khởi động lại khi phát triển |

`.sequelizerc` trỏ Sequelize CLI tới:

- Config: `src/config/config.js`
- Models: `src/models`
- Migrations: `src/database/migrations`
- Seeders: `src/database/seeders`

Backend dùng soft delete (`paranoid`) ở các model. Server mặc định chạy cổng 6863; cấu hình PM2 production đặt cổng 6865.

### 2.3. DevOps và triển khai

- **CI/CD:** `.github/workflows/deploy.yml` chạy khi push nhánh `main` hoặc chạy thủ công. Pipeline dùng Ubuntu, Node 22, Yarn, cài dependency với immutable lockfile, chạy Jest rồi SSH vào VPS để thực thi `deploy.sh`.
- **Kiểm thử trong CI:** lệnh Jest dùng `--passWithNoTests`; hiện không tìm thấy test frontend/backend trong repository, vì vậy bước test có thể thành công dù chưa có ca kiểm thử.
- **Process manager:** PM2, ứng dụng tên `myhotel-api`, chế độ `fork`, một instance; có log và tự restart theo cấu hình.
- **Deploy backend:** `deploy.sh` triển khai vào `/home/my-hotel/myhotel-backend`, dùng NVM/Node 22.19 và Yarn 4.10.3, sao lưu `.env`, đồng bộ mã từ `main`, cài dependency production rồi reload/start PM2.
- **Frontend hosting:** `.htaccess` cho thấy frontend được thiết kế để phục vụ dưới Apache theo kiểu SPA. Không thấy workflow deploy frontend riêng trong `myhotel/`.
- **Hạ tầng cụ thể** như nhà cung cấp VPS, domain production, reverse proxy, chứng chỉ SSL, backup database và monitoring: **Không xác định được đầy đủ từ code, cần bổ sung thủ công**.

## 3. Kiến trúc hệ thống

### 3.1. Luồng giao tiếp Frontend - Backend - Database

```text
Trình duyệt
  └─ React SPA
      ├─ Redux Persist: auth/UI/client state
      ├─ React Query: server state/cache
      └─ Axios REST + Bearer JWT
           ↓ /api/*
        Express API
           ├─ CORS / session / Passport / auth middleware
           ├─ Route → Controller → Service
           ├─ Sequelize transaction/association
           └─ MySQL

Tích hợp ngoài:
  React ──upload trực tiếp──> Cloudinary
  React ↔ Express/Passport ↔ Google OAuth
  React ↔ Express/VNPay utility ↔ Cổng VNPay
```

Luồng phổ biến:

1. React Router hiển thị màn hình theo URL và role.
2. React Query/hook gọi Axios tới API; interceptor gắn access token từ Redux/local storage.
3. Express định tuyến tới module tương ứng; `authenticate` xác minh JWT ở các route được bảo vệ.
4. Controller chuẩn hóa request/response, service xử lý nghiệp vụ và gọi Sequelize.
5. Sequelize đọc/ghi MySQL; các luồng quan trọng như booking charge, tồn kho, hủy booking và payment dùng transaction ở nhiều vị trí.
6. Kết quả trả về frontend, React Query cập nhật cache và UI.

### 3.2. Cấu trúc thư mục frontend

```text
myhotel/
├─ public/                  Tài nguyên tĩnh
├─ src/
│  ├─ assets/              Ảnh, font và tài nguyên giao diện
│  ├─ components/          Component dùng chung và component theo khu vực
│  │  ├─ admin/            Bảng, form, drawer, widget dashboard/quản trị
│  │  ├─ button/           Các nút dùng lại
│  │  ├─ layout/           Header, navigation, footer và layout component
│  │  ├─ select/           Select dùng chung
│  │  ├─ stores/           Component trình bày liên quan khách sạn/phòng
│  │  └─ ui/               UI primitive/dùng chung
│  ├─ hooks/               Hook auth, API, theme và tiện ích nghiệp vụ
│  ├─ i18n/                Cấu hình và locale tiếng Việt/Anh
│  ├─ layouts/             UserLayout, AuthLayout, AppLayout
│  ├─ pages/               Màn hình public/auth/customer/staff/admin/misc
│  ├─ router/              Router chính và route guard theo vai trò
│  ├─ services/            Axios client và service gọi API
│  ├─ store/               Redux store và các slice auth/ui/condo
│  ├─ styles/              CSS/SCSS toàn cục và theo module
│  ├─ utils/               Hàm auth, định dạng, export và tiện ích
│  ├─ App.jsx              Gắn router ứng dụng
│  └─ main.jsx             Bootstrap provider, query, theme, router, error boundary
├─ vite.config.js          Vite, React, Tailwind, alias và dev server
├─ tailwind.config.js      Theme/content/animation Tailwind
└─ jsconfig.json           Alias và cấu hình JavaScript editor
```

### 3.3. Cấu trúc thư mục backend

```text
myhotel-backend/
├─ src/
│  ├─ app/                 Khởi tạo Express app và HTTP server
│  ├─ config/              Cấu hình database, Passport/OAuth
│  ├─ database/
│  │  ├─ migrations/       Tạo/thay đổi bảng
│  │  └─ seeders/          Dữ liệu khởi tạo, gồm role mặc định
│  ├─ middlewares/         Xác thực JWT, phân quyền, validation
│  ├─ models/              Thiết lập association tập trung
│  ├─ modules/             18 model cùng route/controller/service/validation theo nghiệp vụ
│  ├─ routes/              Router tổng, mount toàn bộ module dưới `/api`
│  └─ utils/               Error helper và tiện ích VNPay
├─ start.js                Entry point chạy server
├─ .sequelizerc            Đường dẫn cho Sequelize CLI
├─ ecosystem.config.cjs    Cấu hình PM2
└─ deploy.sh               Script deploy VPS
```

Mỗi module backend chủ yếu theo cấu trúc `*.model.js` + `*.routes.js` → `*.controller.js` → `*.service.js`; một số module có thêm `*.validation.js`. Khác với đường dẫn mặc định trong `.sequelizerc`, các file model nghiệp vụ thực tế nằm trong từng thư mục `src/modules/*`; `src/models/associations-setup.js` tập trung khai báo liên kết giữa chúng.

## 4. Cơ sở dữ liệu

### 4.1. Danh sách toàn bộ model/bảng

Tất cả model bên dưới dùng UUID làm khóa chính và có các cột thời gian `createdAt`, `updatedAt`, `deletedAt` do Sequelize quản lý; `deletedAt` phục vụ soft delete.

| Model | Tên bảng | Trường nghiệp vụ chính | Quan hệ trực tiếp |
|---|---|---|---|
| `Role` | `roles` | `id`, `name`, `description`, `isActive` | Có nhiều `User` |
| `User` | `users` | `id`, `fullName`, `email` (unique), `phone`, `role_id`, `password` (có thể null với OAuth) | Thuộc `Role`; có nhiều `HotelStaff`, `Booking`, `Review`, `InventoryTransaction`, `ExpenseVoucher`, `BookingCharge`, `VoucherUsage` |
| `Hotel` | `hotels` | `id`, `name`, `bannerURL`, `address`, `phone`, `email`, `hasParking` | Có nhiều `HotelStaff`, `RoomType`, `Room`, `Inventory`, `ExpenseVoucher`, `HotelItem`, `Voucher` |
| `HotelStaff` | `hotel_staffs` | `id`, `hotelId`, `userId`, `position`, `hireDate`, `isActive`; unique (`hotelId`, `userId`) | Thuộc `Hotel` và `User`; có nhiều `Booking` được tạo bởi nhân viên |
| `RoomType` | `room_types` | `id`, `name`, `description`, `pricePerNight`, `hotelId` | Thuộc `Hotel`; có nhiều `Room` |
| `Room` | `rooms` | `id`, `number`, `floor`, `bedSingle`, `bedDouble`, `hasBalcony`, `capacity`, `status` (`AVAILABLE`, `LOCK`), `hotelId`, `typeId` | Thuộc `Hotel`, `RoomType`; có nhiều `Booking`, `RoomImage` |
| `RoomImage` | `room_images` | `id`, `roomId`, `imageURL`, `displayOrder`, `isMain` | Thuộc `Room` |
| `Voucher` | `vouchers` | `id`, `hotelId` (nullable), `code` (unique), `name`, `description`, `discountType` (`PERCENT`, `FIXED`), `discountValue`, `maxDiscount`, `minOrderAmount`, `startAt`, `endAt`, `usageLimit`, `perUserLimit`, `appliesTo` (`ROOM`, `EXTRA`, `TOTAL`), `isActive` | Có thể thuộc `Hotel`; có nhiều `Booking`, `VoucherUsage` |
| `Booking` | `bookings` | `id`, `checkinDate`, `checkoutDate`, `status` (`PENDING`, `CONFIRMED`, `CHECKED_IN`, `CHECKED_OUT`, `CANCELLED`), `pricePerNight`, `roomSubtotal`, `extraAmount`, `discountAmount`, `totalPrice`, `paymentStatus` (`PAID`, `PARTIALLY_PAID`, `UNPAID`), `note`, `createdByStaffId`, `customerId`, `roomId`, `voucherId` | Thuộc `User` khách hàng, `Room`, `HotelStaff`, `Voucher`; có một `Review`; có nhiều `BookingCharge`, `Payment`, `VoucherUsage` |
| `Review` | `reviews` | `id`, `rating`, `comment`, `userId`, `bookingId`; `bookingId` unique | Thuộc `User` và `Booking`; mỗi booking tối đa một review |
| `SupplyItem` | `supply_items` | `id`, `name`, `category`, `unit`, `itemType` (`PRODUCT`, `SERVICE`, `FEE`) | Có nhiều `Inventory`, `HotelItem` |
| `HotelItem` | `hotel_items` | `id`, `hotelId`, `supplyItemId`, `costPrice`, `sellPrice`, `isActive`; unique (`hotelId`, `supplyItemId`) | Thuộc `Hotel`, `SupplyItem`; có nhiều `BookingCharge` |
| `BookingCharge` | `booking_charges` | `id`, `bookingId`, `hotelItemId`, `staffId`, `quantity`, `unitPrice`, `amount`, `chargedAt` | Thuộc `Booking`, `HotelItem`, `User` nhân viên; có nhiều `InventoryTransaction` |
| `Inventory` | `inventories` | `id`, `quantity`, `minQuantity`, `location`, `supplyItemId`, `hotelId` | Thuộc `SupplyItem`, `Hotel`; có nhiều `InventoryTransaction` |
| `InventoryTransaction` | `inventory_transactions` | `id`, `quantity`, `transaction_type` (`IN`, `OUT`), `transaction_date`, `notes`, `staffId`, `inventoryId`, `bookingChargeId` | Thuộc `Inventory`, `User` nhân viên và có thể thuộc `BookingCharge` |
| `ExpenseVoucher` | `expense_vouchers` | `id`, `description`, `amount`, `hotelId`, `staffId` | Thuộc `Hotel` và `User` nhân viên |
| `Payment` | `payments` | `id`, `amount`, `method` (`CASH`, `BANK_TRANSFER`, `VNPAY`), `gatewayTransactionId`, `transactionRef` (unique, nullable), `paidAt`, `status` (`PENDING`, `SUCCESS`, `FAILED`, `REFUNDED`), `type` (`CHARGE`, `REFUND`), `bookingId` | Thuộc `Booking` |
| `VoucherUsage` | `voucher_usages` | `id`, `voucherId`, `userId`, `bookingId`, `usedAt` | Thuộc `Voucher`, `User`, `Booking` |

Ghi chú schema:

- `Voucher.hotelId` nullable cho phép voucher toàn hệ thống hoặc voucher riêng khách sạn.
- `Review.bookingId` unique tạo quan hệ một-một giữa booking và review.
- `HotelStaff` là bảng liên kết có thuộc tính giữa khách sạn và người dùng.
- Không có model/bảng `Invoice` hay `Notification` trong code hiện tại dù README backend có nhắc đến các khái niệm này.

### 4.2. ERD dạng text

```text
Role 1 ─── n User

Hotel 1 ─── n HotelStaff n ─── 1 User
Hotel 1 ─── n RoomType 1 ─── n Room
Hotel 1 ─── n Room
Room  1 ─── n RoomImage

User(Customer) 1 ─── n Booking n ─── 1 Room
HotelStaff     1 ─── n Booking           (người tạo booking, có thể null)
Voucher        1 ─── n Booking           (voucher có thể null)
Booking        1 ─── 0..1 Review n ─── 1 User
Booking        1 ─── n Payment

Hotel      1 ─── n HotelItem n ─── 1 SupplyItem
Hotel      1 ─── n Inventory n ─── 1 SupplyItem
Booking    1 ─── n BookingCharge n ─── 1 HotelItem
User(Staff)1 ─── n BookingCharge

Inventory     1 ─── n InventoryTransaction
BookingCharge 1 ─── n InventoryTransaction
User(Staff)   1 ─── n InventoryTransaction

Hotel       1 ─── n ExpenseVoucher n ─── 1 User(Staff)
Hotel       1 ─── n Voucher

Voucher 1 ─── n VoucherUsage n ─── 1 User
Booking 1 ─── n VoucherUsage
```

Quan hệ nhiều-nhiều suy ra:

- `Hotel` n-n `User` qua `HotelStaff`.
- `Hotel` n-n `SupplyItem` qua `HotelItem` đối với danh mục được bán, đồng thời được quản lý tồn kho qua `Inventory`.
- `Booking` n-n `HotelItem` qua `BookingCharge`.
- `User` n-n `Voucher` qua `VoucherUsage`.

## 5. Danh sách API / module nghiệp vụ

### 5.1. Quy ước chung

- API nghiệp vụ được mount dưới `/api`; health check ở `GET /health`.
- Các route ghi “xác thực” dùng JWT qua middleware `authenticate`.
- Nhiều module có mẫu CRUD chung: tạo, danh sách, thống kê, chi tiết, cập nhật, xóa mềm và khôi phục.
- Response/error cụ thể do controller/service của từng module xử lý.

### 5.2. Auth

| Endpoint | Mục đích |
|---|---|
| `POST /api/auth/register` | Đăng ký tài khoản Customer |
| `POST /api/auth/login` | Đăng nhập email/mật khẩu và trả token |
| `POST /api/auth/google-login` | Hoàn tất/đồng bộ đăng nhập Google từ frontend |
| `POST /api/auth/reset-password` | Đặt lại mật khẩu bằng email và mật khẩu mới |
| `PUT /api/auth/change-password` | Đổi mật khẩu người đang đăng nhập; cần xác thực |
| `GET /api/auth/google` | Bắt đầu Google OAuth qua Passport |
| `GET /api/auth/google/callback` | Callback Google OAuth và chuyển về frontend |
| `POST /api/auth/google/success` | Lấy dữ liệu đăng nhập sau OAuth theo `userId` |

Không có `POST /api/auth/refresh-token`, dù frontend đang cố gọi endpoint này khi access token hết hạn.

### 5.3. Users

Tất cả cần xác thực:

- `POST /api/users/`: tạo người dùng.
- `GET /api/users/`: danh sách/tìm kiếm/phân trang người dùng.
- `GET /api/users/statistic`: thống kê người dùng.
- `GET /api/users/:id`: chi tiết người dùng.
- `PUT /api/users/:id`: cập nhật người dùng/hồ sơ.
- `DELETE /api/users/:id`: xóa mềm người dùng.

Không có route restore user và không có `/api/users/me/avatar`, dù frontend có hook avatar cho endpoint này.

### 5.4. Roles

Tất cả cần xác thực:

- `POST /api/roles/`: tạo vai trò.
- `GET /api/roles/`: danh sách vai trò.
- `GET /api/roles/statistic`: thống kê vai trò.
- `GET /api/roles/:id`: chi tiết vai trò.
- `PUT /api/roles/:id`: cập nhật vai trò.
- `DELETE /api/roles/:id`: xóa mềm vai trò.
- `POST /api/roles/:id/restore`: khôi phục vai trò.

### 5.5. Hotels

- `GET /api/hotels/`: danh sách/tìm kiếm khách sạn; công khai.
- `GET /api/hotels/statistic`: thống kê khách sạn; công khai theo route hiện tại.
- `GET /api/hotels/:id`: chi tiết khách sạn; công khai.
- `POST /api/hotels/`: tạo khách sạn; cần xác thực.
- `PUT /api/hotels/:id`: cập nhật khách sạn; cần xác thực.
- `DELETE /api/hotels/:id`: xóa mềm khách sạn; cần xác thực.
- `POST /api/hotels/:id/restore`: khôi phục khách sạn; cần xác thực.

### 5.6. Hotel Staff

Tất cả cần xác thực:

- `POST /api/hotel-staff/`: phân công/tạo nhân viên khách sạn.
- `GET /api/hotel-staff/`: danh sách nhân viên khách sạn.
- `GET /api/hotel-staff/statistic`: thống kê nhân viên.
- `GET /api/hotel-staff/:id`: chi tiết phân công nhân viên.
- `PUT /api/hotel-staff/:id`: cập nhật vị trí/trạng thái phân công.
- `DELETE /api/hotel-staff/:id`: xóa mềm phân công.
- `POST /api/hotel-staff/:id/restore`: khôi phục phân công.

### 5.7. Room Types

Tất cả cần xác thực:

- `POST /api/room-types/`: tạo loại phòng.
- `GET /api/room-types/`: danh sách loại phòng.
- `GET /api/room-types/statistic`: thống kê loại phòng.
- `GET /api/room-types/:id`: chi tiết loại phòng.
- `PUT /api/room-types/:id`: cập nhật loại phòng.
- `DELETE /api/room-types/:id`: xóa mềm loại phòng.
- `POST /api/room-types/:id/restore`: khôi phục loại phòng.

### 5.8. Rooms

Theo route hiện tại, toàn bộ endpoint phòng đều công khai vì middleware xác thực/phân quyền đang bị comment:

- `GET /api/rooms/booking`: lấy dữ liệu phòng phục vụ chọn phòng/booking.
- `GET /api/rooms/`: danh sách phòng; hỗ trợ bộ lọc và loại trừ lịch đặt bị trùng khi truyền đúng tên tham số ngày.
- `POST /api/rooms/`: tạo phòng.
- `GET /api/rooms/statistic`: thống kê phòng.
- `GET /api/rooms/:id`: chi tiết phòng, gồm các association liên quan.
- `PUT /api/rooms/:id`: cập nhật phòng.
- `DELETE /api/rooms/:id`: xóa mềm phòng.
- `POST /api/rooms/:id/restore`: khôi phục phòng.

### 5.9. Room Images

Tất cả cần xác thực:

- `GET /api/room-images/`: danh sách ảnh phòng.
- `GET /api/room-images/statistic`: thống kê ảnh.
- `GET /api/room-images/:id`: chi tiết ảnh.
- `GET /api/room-images/room/:roomId`: danh sách ảnh của một phòng.
- `GET /api/room-images/room/:roomId/main`: ảnh chính của phòng.
- `POST /api/room-images/`: tạo bản ghi ảnh.
- `PUT /api/room-images/:id`: cập nhật ảnh.
- `PATCH /api/room-images/:id/main`: đặt ảnh chính.
- `PATCH /api/room-images/:id/order`: cập nhật thứ tự ảnh.
- `DELETE /api/room-images/:id`: xóa mềm ảnh.
- `POST /api/room-images/:id/restore`: khôi phục ảnh.

### 5.10. Bookings

Tất cả cần xác thực:

- `POST /api/bookings/`: tạo booking, tính tiền phòng và voucher trong transaction.
- `GET /api/bookings/`: danh sách booking theo bộ lọc/quyền sử dụng ở frontend.
- `GET /api/bookings/statistic`: thống kê booking.
- `GET /api/bookings/:id`: chi tiết booking và dữ liệu liên quan.
- `PUT /api/bookings/:id`: cập nhật booking/ngày/trạng thái.
- `DELETE /api/bookings/:id`: hủy/xóa booking theo service hủy, có xử lý khoản phát sinh, tồn kho và refund tùy trạng thái.
- `POST /api/bookings/:id/restore`: khôi phục booking đã xóa mềm.

### 5.11. Reviews

Tất cả cần xác thực:

- `POST /api/reviews/`: tạo đánh giá cho booking.
- `GET /api/reviews/`: danh sách đánh giá.
- `GET /api/reviews/statistic`: thống kê đánh giá.
- `GET /api/reviews/:id`: chi tiết đánh giá.
- `PUT /api/reviews/:id`: sửa đánh giá.
- `DELETE /api/reviews/:id`: xóa mềm đánh giá.
- `POST /api/reviews/:id/restore`: khôi phục đánh giá.

### 5.12. Supply Items

Tất cả cần xác thực:

- `POST /api/supply-items/`: tạo danh mục sản phẩm/dịch vụ/phí.
- `GET /api/supply-items/`: danh sách danh mục.
- `GET /api/supply-items/select-list`: danh sách rút gọn cho control chọn.
- `GET /api/supply-items/statistic`: thống kê danh mục.
- `GET /api/supply-items/:id`: chi tiết danh mục.
- `PUT /api/supply-items/:id`: cập nhật danh mục.
- `DELETE /api/supply-items/:id`: xóa mềm danh mục.
- `POST /api/supply-items/:id/restore`: khôi phục danh mục.

### 5.13. Hotel Items

Tất cả cần xác thực:

- `POST /api/hotel-items/`: gắn sản phẩm/dịch vụ vào khách sạn cùng giá vốn/giá bán.
- `GET /api/hotel-items/`: danh sách mặt hàng/dịch vụ theo khách sạn.
- `GET /api/hotel-items/statistic`: thống kê hotel item.
- `GET /api/hotel-items/:id`: chi tiết hotel item.
- `PUT /api/hotel-items/:id`: cập nhật giá/trạng thái.
- `DELETE /api/hotel-items/:id`: xóa mềm.
- `POST /api/hotel-items/:id/restore`: khôi phục.

### 5.14. Booking Charges

Tất cả cần xác thực:

- `POST /api/booking-charges/`: thêm sản phẩm/dịch vụ/phí vào booking; sản phẩm có thể tự trừ kho.
- `GET /api/booking-charges/`: danh sách khoản phát sinh.
- `GET /api/booking-charges/statistic`: thống kê khoản phát sinh.
- `GET /api/booking-charges/:id`: chi tiết khoản phát sinh.
- `PUT /api/booking-charges/:id`: sửa số lượng/giá, điều chỉnh tồn kho và tổng tiền.
- `DELETE /api/booking-charges/:id`: xóa mềm, hoàn lại tồn kho và tính lại booking.
- `POST /api/booking-charges/:id/restore`: khôi phục khoản phát sinh.

### 5.15. Inventories

Tất cả cần xác thực:

- `POST /api/inventories/`: tạo bản ghi tồn kho.
- `GET /api/inventories/`: danh sách tồn kho.
- `GET /api/inventories/statistic`: thống kê và cảnh báo tồn kho.
- `GET /api/inventories/:id`: chi tiết tồn kho.
- `PUT /api/inventories/:id`: cập nhật tồn kho/ngưỡng tối thiểu/vị trí.
- `DELETE /api/inventories/:id`: xóa mềm.
- `POST /api/inventories/:id/restore`: khôi phục.

### 5.16. Inventory Transactions

Tất cả cần xác thực:

- `POST /api/inventory-transactions/`: nhập/xuất kho và cập nhật số lượng trong transaction.
- `GET /api/inventory-transactions/`: lịch sử giao dịch kho.
- `GET /api/inventory-transactions/statistic`: thống kê giao dịch kho.
- `GET /api/inventory-transactions/:id`: chi tiết giao dịch.
- `PUT /api/inventory-transactions/:id`: sửa giao dịch và tính lại chênh lệch tồn.
- `DELETE /api/inventory-transactions/:id`: xóa mềm và hoàn tác ảnh hưởng tồn kho.
- `POST /api/inventory-transactions/:id/restore`: khôi phục giao dịch.

### 5.17. Expense Vouchers

Tất cả cần xác thực:

- `POST /api/expense-vouchers/`: tạo phiếu chi.
- `GET /api/expense-vouchers/`: danh sách phiếu chi.
- `GET /api/expense-vouchers/statistic`: thống kê chi phí.
- `GET /api/expense-vouchers/:id`: chi tiết phiếu chi.
- `PUT /api/expense-vouchers/:id`: cập nhật phiếu chi.
- `DELETE /api/expense-vouchers/:id`: xóa mềm.
- `POST /api/expense-vouchers/:id/restore`: khôi phục.

### 5.18. Vouchers

Tất cả cần xác thực:

- `GET /api/vouchers/`: danh sách voucher.
- `GET /api/vouchers/statistic`: thống kê voucher.
- `GET /api/vouchers/select`: danh sách voucher có thể chọn/áp dụng.
- `POST /api/vouchers/`: tạo voucher.
- `GET /api/vouchers/:id`: chi tiết voucher.
- `PUT /api/vouchers/:id`: cập nhật voucher.
- `DELETE /api/vouchers/:id`: xóa mềm voucher.
- `POST /api/vouchers/:id/restore`: khôi phục voucher.
- `POST /api/vouchers/apply/:bookingId`: áp voucher và tính lại booking.
- `POST /api/vouchers/remove/:bookingId`: gỡ voucher và tính lại booking.

### 5.19. Voucher Usages

Tất cả cần xác thực:

- `GET /api/voucher-usages/`: danh sách lịch sử dùng voucher.
- `GET /api/voucher-usages/statistic`: thống kê lượt dùng.
- `GET /api/voucher-usages/:id`: chi tiết lượt dùng.
- `GET /api/voucher-usages/voucher/:voucherId/count`: đếm lượt dùng của voucher.
- `GET /api/voucher-usages/check/:userId/:voucherId`: kiểm tra người dùng đã dùng voucher/đạt giới hạn chưa.
- `POST /api/voucher-usages/`: tạo lượt dùng.
- `PUT /api/voucher-usages/:id`: cập nhật lượt dùng.
- `DELETE /api/voucher-usages/:id`: xóa mềm lượt dùng.
- `POST /api/voucher-usages/:id/restore`: khôi phục lượt dùng.

### 5.20. Payments

Tất cả cần xác thực trừ các callback VNPay ở mục sau:

- `POST /api/payments/`: tạo payment; tiền mặt thành công ngay, phương thức khác có thể ở trạng thái chờ.
- `GET /api/payments/`: danh sách payment.
- `GET /api/payments/statistic`: thống kê payment.
- `POST /api/payments/refund/:bookingId`: tạo bản ghi hoàn tiền; dùng middleware admin/moderator.
- `GET /api/payments/booking/:bookingId`: danh sách payment của booking; dùng middleware admin.
- `GET /api/payments/:id`: chi tiết payment.
- `PUT /api/payments/:id`: cập nhật payment.
- `DELETE /api/payments/:id`: xóa mềm payment.
- `POST /api/payments/:id/restore`: khôi phục payment.

### 5.21. VNPay

Cùng một router được mount tại cả `/api/payment-vnpay` và `/api/payment`, nên mỗi endpoint có hai URL tương đương:

- `POST /create-payment-url`: tạo URL thanh toán VNPay từ booking/số tiền.
- `GET /vnpay-return`: nhận kết quả khi trình duyệt quay lại.
- `POST /vnpay-ipn` và `GET /vnpay-ipn`: nhận thông báo máy-chủ-tới-máy-chủ từ VNPay.
- `GET /status/:bookingId`: kiểm tra trạng thái thanh toán của booking.

Các route này không gắn middleware xác thực trong router hiện tại.

### 5.22. Dashboard

Tất cả cần xác thực. Middleware giới hạn admin đã được khai báo nhưng hiện bị comment tại route:

- `GET /api/dashboard/overview`: KPI tổng quan khách sạn, phòng, booking, khách, nhân viên và doanh thu.
- `GET /api/dashboard/revenue-chart`: chuỗi dữ liệu doanh thu theo khoảng thời gian.
- `GET /api/dashboard/booking-status-chart`: phân bố booking theo trạng thái.
- `GET /api/dashboard/top-rooms`: phòng có hiệu quả/booking cao.
- `GET /api/dashboard/recent-bookings`: booking gần đây.
- `GET /api/dashboard/recent-reviews`: đánh giá gần đây.
- `GET /api/dashboard/expense-summary`: tổng hợp doanh thu, chi phí, lợi nhuận.
- `GET /api/dashboard/low-inventory`: danh sách tồn kho dưới ngưỡng.

### 5.23. Health check

- `GET /health`: kiểm tra server hoạt động; không nằm dưới `/api`.

Không tìm thấy module API cho hóa đơn (`invoices`), thông báo (`notifications`), email/SMS hay upload file ở backend hiện tại.

## 6. Tính năng chính theo từng màn hình/luồng người dùng

### 6.1. Màn hình công khai

| Route | Page | Chức năng và luồng chính |
|---|---|---|
| `/` | `Home` | Hero tìm khách sạn/phòng theo địa điểm, ngày và số khách; phòng nổi bật; dịch vụ, giới thiệu, đánh giá mẫu, chính sách, liên hệ và CTA. Form liên hệ ở đây chỉ log dữ liệu/hiển thị thành công, chưa gửi backend. |
| `/hotels` | `Hotels` | Danh sách khách sạn dạng lưới/danh sách, lọc, sắp xếp, phân trang và mở chi tiết. Một số tham số UI như rating/facilities/price/sort chưa được backend xử lý đầy đủ. |
| `/hotels/:id` | `HotelDetail` | Thông tin khách sạn, tab tổng quan/phòng/đánh giá/vị trí và CTA đặt phòng. Nút đặt hiện đưa người dùng tới đăng nhập với ý định quay lại booking. Phần khách sạn tương tự dùng hook/kiểu dữ liệu chưa khớp API chi tiết. |
| `/search` | `Search` | Nhận địa điểm, ngày và số khách từ query; hiển thị kết quả khách sạn và sắp xếp. Backend hiện chủ yếu nhận địa điểm/phân trang; ngày và số khách chưa tham gia lọc thực tế. |
| `/rooms` | `Rooms` | Danh sách phòng, lọc theo khách sạn, số/floor, sức chứa, giường, ban công, trạng thái, ngày; xem chi tiết/đặt phòng. Frontend gửi `checkIn`/`checkOut` trong khi backend chờ `checkinDate`/`checkoutDate`, nên lọc phòng trống theo ngày chưa hoạt động đúng ở màn này. `CreateLeadModal` có khung nhưng chưa được mở và mutation còn để trống/comment. |
| `/rooms/:id` | `RoomDetail` | Gallery ảnh, thông tin khách sạn/phòng, loại phòng, tiện nghi/thông số, giá, lịch đã đặt và booking drawer; có khu vực phòng gợi ý. Nút yêu thích chưa có xử lý; phản hồi minh họa đang là dữ liệu tĩnh. |
| `/about` | `About` | Trang tĩnh về câu chuyện, sứ mệnh, giá trị, hành trình, đội ngũ, gallery và CTA. |
| `/contact` | `Contact` | Thông tin liên hệ, FAQ, mạng xã hội, bản đồ nhúng và form. Form hiện mô phỏng gửi bằng timeout, không có API lưu/gửi email. |
| `/payment` | `PaymentPage` | Nhận booking từ router state, chọn đặt cọc 50% hoặc thanh toán toàn bộ, gọi API tạo URL VNPay và chuyển hướng sang cổng thanh toán. Route chưa được bọc protected route. |
| `/payment/return` | `PaymentReturn` | Đọc tham số VNPay trả về, tải booking, hiển thị thành công/thất bại, tóm tắt giao dịch và điều hướng tới lịch sử đặt phòng. Link thử lại trỏ `/booking`, nhưng route này không tồn tại. |

Luồng đặt phòng trực tiếp từ `RoomDetail`:

1. Người dùng mở booking drawer; nếu chưa đăng nhập thì được yêu cầu đăng nhập.
2. Chọn ngày không trùng các booking đã tải của phòng.
3. Chọn voucher, xem tiền phòng/giảm giá/tổng tiền được tính ở UI.
4. Tạo booking qua `POST /api/bookings`.
5. Chuyển tới `/payment` để chọn mức thanh toán và đi VNPay.

### 6.2. Màn hình xác thực

| Route | Page | Chức năng và luồng chính |
|---|---|---|
| `/auth/login` | `ManageLogin` | Chọn loại đăng nhập Admin/Nhân viên/Khách hàng và render form tương ứng. Cả ba đều dùng `POST /auth/login`; admin/nhân viên kiểm tra role ở frontend trước khi lưu phiên. |
| `/auth/register` | `Register` | Form đăng ký ba bước, điều khoản và thông tin tài khoản; gọi API đăng ký Customer. Trường `userName`/newsletter trong UI không được backend lưu vào model User. |
| `/auth/forgot-password` | `ForgotPassword` | Giao diện nhập email và báo thành công sau timeout; chưa gọi endpoint reset password backend. |
| `/auth/success` | `GoogleSuccess` | Nhận dữ liệu redirect Google OAuth, gọi `google-login`, lưu user/token và điều hướng theo vai trò. |

`AdminLogin`, `EmployeeLogin` và `Login` là các màn hình con của `ManageLogin`, không có URL độc lập.

### 6.3. Màn hình khách hàng

Các route này được bảo vệ với vai trò `customer`:

| Route | Page | Chức năng và trạng thái |
|---|---|---|
| `/my-bookings` | `MyBookings` | Danh sách và thống kê booking của khách, lọc trạng thái, mở drawer chi tiết, thanh toán phần còn lại, hủy booking, tạo/sửa review và hiển thị hướng dẫn hoàn tiền. Chức năng sửa booking vẫn là TODO/“sắp có”. |
| `/my-bookings/view/:id` | `MyBookings` | Dùng lại màn danh sách và đọc `id` trên URL để tự mở drawer chi tiết booking tương ứng. |
| `/profile` | `Profile` | Xem/sửa họ tên, điện thoại và đổi mật khẩu. Có hook upload avatar gọi endpoint chưa tồn tại nên avatar chưa hoàn chỉnh. |
| `/booking/new` | `NewBookingPage` | Mới là placeholder hiển thị tham số khách sạn/phòng; chưa phải form đặt phòng hoàn chỉnh. |
| `/bookings/:id` | `BookingDetailPage` trong nhóm customer | Mới là placeholder hiển thị booking ID. |
| `/payment/:bookingId` | `PaymentPage` trong nhóm customer | Mới là placeholder; khác với luồng VNPay thực tế ở route công khai `/payment`. |
| `/reviews/:bookingId` | `ReviewPage` | Mới là placeholder; chức năng review thực tế đã được tích hợp trong `MyBookings`. |
| `/my-vouchers` | `VouchersPage` | Màn hình placeholder/rỗng, chưa có luồng quản lý voucher của khách. |
| `/notifications` | `NotificationsPage` | Màn hình placeholder/rỗng; route bị khai báo lặp và chưa có backend notification. |

Lưu ý nghiệp vụ hủy: UI `MyBookings` đang cập nhật `status=CANCELLED` bằng `PUT`. Service backend có luồng hủy đầy đủ hơn ở `DELETE /bookings/:id` để hoàn kho/xóa charge/tạo refund. Hai luồng này chưa đồng nhất.

### 6.4. Màn hình nhân viên

| Route | Page | Chức năng và luồng chính |
|---|---|---|
| `/staff/dashboard` | Staff `Dashboard` | KPI, doanh thu, trạng thái booking, booking gần đây và cảnh báo tồn kho; dùng chung phần lớn hook/component dashboard quản trị. |
| `/staff/bookings` | Staff `Bookings` | Quản lý booking gần như cùng chức năng với admin: tìm kiếm/lọc, CRUD, chọn phòng, tạo nhanh khách hàng, đổi trạng thái, quản lý khoản phát sinh, ghi nhận thanh toán và xuất Excel. |
| `/staff/rooms` | Staff `Rooms` | Danh sách/CRUD phòng, bộ lọc, ảnh phòng và xuất dữ liệu; phần lớn mã dùng chung hoặc tương đương màn admin. |

### 6.5. Màn hình quản trị

`/admin` không render màn hình riêng mà chuyển hướng tới `/admin/dashboard`.

| Route | Page | Chức năng và luồng chính |
|---|---|---|
| `/admin/dashboard` | `admin/dashboard` | KPI tổng quan, biểu đồ doanh thu, trạng thái booking, công suất/pipeline, tài chính, booking gần đây, review gần đây và cảnh báo tồn kho. Route frontend cho cả `admin` và `staff`. |
| `/admin/booking` | `admin/booking` | Danh sách, filter ngày/khách sạn/trạng thái, thống kê, CRUD booking, chọn phòng, tạo khách hàng, cập nhật vòng đời booking, ghi nhận payment, thêm/sửa/xóa dịch vụ phát sinh và xuất Excel. Cho cả `admin` và `staff`. |
| `/admin/vouchers` | `admin/vouchers` | CRUD voucher, lọc theo khách sạn/loại/trạng thái, bật tắt, xem chi tiết, thống kê và xuất Excel. |
| `/admin/reviews` | `admin/reviews` | Danh sách, filter, thống kê, xem chi tiết và xuất Excel. State/form create có tồn tại nhưng toolbar không mở form và chưa thấy luồng sửa/xóa được nối đầy đủ; hiện thiên về chỉ đọc. |
| `/admin/hotels` | `admin/hotels` | CRUD khách sạn, tìm kiếm, filter bãi đỗ xe, thống kê, drawer chi tiết gồm danh sách phòng và xuất Excel. |
| `/admin/room-types` | `admin/room-types` | CRUD loại phòng, lọc theo khách sạn, thống kê, xem chi tiết và xuất Excel. |
| `/admin/rooms` | `admin/rooms` | CRUD phòng, lọc/tìm kiếm/trạng thái, thống kê, xem chi tiết, upload và đồng bộ nhiều ảnh Cloudinary/room-images, xuất Excel. Cho cả `admin` và `staff`. |
| `/admin/hotel-items` | `admin/hotel-items` | Quản lý sản phẩm/dịch vụ bán tại từng khách sạn, giá vốn/giá bán/trạng thái, filter, thống kê, chi tiết và xuất Excel. |
| `/admin/supplies` | `admin/supplies` | Các tab danh mục supply, tồn kho và giao dịch kho; tạo/sửa/xóa, nhập/xuất kho, liên kết mặt hàng với khách sạn, quản lý giá, thống kê, chi tiết và xuất Excel. |
| `/admin/users` | `admin/users` | CRUD người dùng, lọc role, tìm kiếm, thống kê, xem chi tiết và xuất Excel. Route frontend cho cả `admin` và `staff`. |
| `/admin/roles` | `admin/roles` | Danh sách, phân trang và thống kê role. Hook có CRUD nhưng UI chính chưa nối thao tác tạo/sửa/xóa; một số field UI (`code`, `isSystem`) không tồn tại trong model backend. |
| `/admin/profile` | `admin/profile` | Tải/cập nhật hồ sơ người dùng và đổi mật khẩu. |
| `/admin/staff` | `admin/staff` | Giao diện danh sách nhân viên, bộ lọc và các nút xem/sửa/tạo/xóa. Chưa hoàn thiện: frontend gọi `/api/staff` trong khi backend mount `/api/hotel-staff`; các nút chính chưa có handler đầy đủ. Route còn tồn tại nhưng mục điều hướng đã bị comment. |

### 6.6. Trang lỗi và trang chưa được định tuyến

- `NotFound`: được dùng cho wildcard `*`.
- `GenericError`: được dùng bởi error boundary toàn ứng dụng.
- `ServerError`: có file màn hình nhưng không có route riêng.
- `admin/setting`: có giao diện tab cài đặt chung, bảo mật, thông báo, tích hợp và bảo trì; không được mount trong router/nav và hook chỉ mô phỏng dữ liệu bằng timeout.
- Không có route `/auth/error`, `/booking`, trang điều khoản riêng hoặc trang chính sách riêng dù một số nút/link có tham chiếu tới các luồng tương tự.

## 7. Tính năng nâng cao / nổi bật

| Tính năng | Mức độ hiện tại | Chi tiết |
|---|---|---|
| Thanh toán online VNPay | Đã có luồng chính | Tạo payment URL, return, IPN, kiểm tra trạng thái, ghi nhận payment và cập nhật booking; frontend hỗ trợ đặt cọc 50% hoặc trả toàn bộ. Cần kiểm thử end-to-end với cấu hình merchant thật. |
| Đăng nhập Google | Đã có code tích hợp | Passport Google OAuth ở backend và trang callback ở frontend; chỉ hoạt động khi có đủ biến môi trường Google/client URL. |
| Quản lý payment/refund | Có backend và UI quản trị | Hỗ trợ CASH, BANK_TRANSFER, VNPAY, trạng thái thanh toán và bản ghi refund. Logic refund hiện dựa trên payment charge thành công đầu tiên, cần xác nhận lại với yêu cầu nghiệp vụ nhiều lần thanh toán. |
| Kho gắn với dịch vụ booking | Đã triển khai tương đối sâu | Khi thêm/sửa/xóa sản phẩm phát sinh, hệ thống tạo giao dịch kho, kiểm tra tồn âm, hoàn/trừ chênh lệch và tính lại tổng booking. |
| Voucher nâng cao | Đã có model/API chính | Hỗ trợ phần trăm/số tiền cố định, trần giảm, đơn tối thiểu, thời gian, tổng lượt, giới hạn theo người và phạm vi ROOM/EXTRA/TOTAL. Endpoint áp voucher sau khi đã tạo booking chưa đồng bộ hoàn toàn bản ghi `VoucherUsage`. |
| Dashboard/thống kê | Đã có | Recharts ở frontend; backend có KPI, doanh thu, trạng thái booking, top room, booking/review gần đây, chi phí và tồn kho thấp. Một số câu SQL doanh thu chưa lọc đầy đủ payment theo `status/type`, cần kiểm tra tính đúng đắn. |
| Đa ngôn ngữ | Đã có nền tảng | i18next với tiếng Việt và tiếng Anh; mặc định tiếng Việt. Mức độ bao phủ bản dịch từng chuỗi cần rà soát UI thực tế. |
| Upload ảnh | Đã có cho ảnh phòng | Frontend upload trực tiếp lên Cloudinary rồi lưu URL qua room-images API. Backend không có module upload file riêng. |
| Tìm kiếm/lọc nâng cao | Có nhưng chưa đồng bộ toàn bộ | Nhiều màn có filter, sort, date, hotel, status và pagination. Một số tên query/tiêu chí frontend không được backend hiểu, ví dụ ngày ở trang Rooms và bộ lọc nâng cao Hotels/Search. |
| Phân quyền nhiều vai trò | Có ở frontend, chưa chặt ở backend | Frontend có route guard cho admin/staff/customer. Backend phần lớn chỉ kiểm tra đăng nhập; route phòng còn bỏ cả xác thực. Tên role viết hoa trong seed và tên viết thường trong middleware cũng có nguy cơ lệch. |
| Soft delete/restore | Đã có trên nhiều module | Sequelize `paranoid` và endpoint restore cho đa số dữ liệu danh mục/nghiệp vụ. |
| Excel export | Đã có ở nhiều màn admin/staff | Dùng thư viện `xlsx` để xuất danh sách. |
| Bản đồ | Mức cơ bản | Trang Contact/Hotel hiển thị vị trí/bản đồ nhúng hoặc nội dung vị trí; chưa thấy tính năng GIS, tìm theo bán kính hay chỉ đường động. |
| Real-time/chat/thông báo | Chưa hoàn thiện | `socket.io` được cài nhưng không thấy khởi tạo/sử dụng; trang Notifications là placeholder và không có model/API notification. Không có chat. |
| AI/chatbot | Chưa có | Không tìm thấy dependency, module, endpoint hay UI AI/chatbot. |
| Email/SMS | Chưa có luồng thực thi | Có tên biến môi trường email nhưng không thấy service gửi email; không có tích hợp SMS. Form liên hệ và forgot password đang mô phỏng ở frontend. |
| Redis/cache/cron/logging nâng cao | Chưa dùng | `ioredis`, `node-cron`, `winston` nằm trong dependencies nhưng không thấy được import trong mã nguồn `src`. |
| Hóa đơn | Chưa có | README và một số constant có nhắc tới invoice, nhưng không có model, migration, route/controller/service hay màn hình hoàn chỉnh. |

## 8. Phân quyền và vai trò người dùng

### 8.1. Vai trò trong dữ liệu

Seeder backend tạo ba role:

- `Admin`
- `Staff`
- `Customer`

Frontend chuẩn hóa role thành chữ thường để kiểm tra route. `Guest` là trạng thái chưa đăng nhập, không phải bản ghi role trong database.

### 8.2. Quyền theo giao diện frontend

| Vai trò | Phạm vi chính |
|---|---|
| Guest | Trang công khai; xem/tìm khách sạn và phòng; đăng nhập/đăng ký. |
| Customer | Booking mới, lịch sử/chi tiết booking, payment, review, hồ sơ, voucher cá nhân và notifications; một số trang trong nhóm này còn placeholder. |
| Staff | Dashboard staff, quản lý booking, quản lý phòng; đồng thời được route guard frontend cho truy cập một số route `/admin` gồm dashboard, bookings, rooms và users. |
| Admin | Toàn bộ vùng quản trị: dashboard, hotel, room type, room, booking, voucher, review, supplies/inventory, hotel item, users, roles, staff và profile. |

### 8.3. Thực trạng kiểm soát quyền backend

- `authenticate` xác minh JWT và nạp user/role.
- `authorize(...roles)` so sánh tên role; có helper `adminOnly` và `adminOrModerator`.
- Chỉ một số route payment dùng guard role rõ ràng.
- Dashboard có guard admin nhưng đang bị comment.
- Rooms có cả xác thực/phân quyền bị comment, nên cả thao tác ghi đang công khai theo route hiện tại.
- Hotels chỉ yêu cầu đăng nhập cho thao tác ghi.
- Phần lớn các module quản trị khác chỉ yêu cầu đăng nhập, chưa kiểm tra Admin/Staff chi tiết.
- Seeder dùng `Admin`, `Staff`, `Customer` nhưng một số middleware kiểm tra `admin`, `guard`, `cleaner`, `technician` theo đúng chuỗi; so sánh case-sensitive có thể khiến quyền không hoạt động như mong muốn.
- Frontend guard chỉ bảo vệ trải nghiệm UI, không thay thế kiểm soát quyền trên server.

Kết luận: phân vai giao diện đã tương đối rõ, nhưng authorization backend **chưa đủ chặt để dùng production** nếu chưa chuẩn hóa tên role và gắn guard theo từng nghiệp vụ.

## 9. Trạng thái hiện tại của dự án

### 9.1. Phần đã có/đã triển khai

- Cấu trúc frontend React và backend Express/Sequelize hoàn chỉnh, phân module rõ ràng.
- Authentication email/mật khẩu bằng JWT; đăng ký Customer; đổi mật khẩu.
- Có code tích hợp Google OAuth.
- CRUD chính cho hotel, room type, room, room image, user, role, staff assignment, booking, review, voucher, supply, hotel item, inventory, inventory transaction, expense, booking charge và payment.
- Luồng đặt phòng từ chi tiết phòng tới VNPay.
- Quản lý booking và phòng cho admin/staff.
- Nghiệp vụ dịch vụ phát sinh gắn với tồn kho và tổng tiền booking.
- Dashboard và báo cáo trực quan.
- Theme sáng/tối, responsive UI, i18n Việt/Anh và xuất Excel.
- Migration/seeder, PM2, script deploy và GitHub Actions cho backend.

### 9.2. Phần đang dở hoặc có dấu hiệu chưa hoàn thiện

- Các customer page `/booking/new`, `/bookings/:id`, `/payment/:bookingId`, `/reviews/:bookingId`, `/my-vouchers`, `/notifications` mới là placeholder hoặc rỗng.
- Sửa booking trong `MyBookings` là TODO.
- Forgot password và form liên hệ chỉ mô phỏng; backend reset password có endpoint nhưng frontend chưa sử dụng, và backend reset trực tiếp bằng email/mật khẩu mới mà chưa thấy token/OTP xác minh.
- `AdminStaff` dùng sai base API (`/staff` thay vì `/hotel-staff`) và chưa nối đầy đủ nút thao tác.
- `AdminSetting` có UI mock nhưng không có route thật/API thật.
- `AdminRoles` và `AdminReviews` có hook/state nhưng UI thao tác ghi chưa hoàn chỉnh; model field và UI role còn lệch nhau.
- `CreateLeadModal` trong danh sách phòng chưa được kích hoạt và mutation chưa cài đặt.
- Bộ lọc frontend/backend chưa thống nhất ở Hotels/Search/Rooms; đặc biệt `checkIn/checkOut` và `checkinDate/checkoutDate`.
- Axios gọi refresh token nhưng backend không có endpoint.
- Hook avatar gọi endpoint backend không tồn tại.
- Một số link/route bị thiếu, ví dụ `/booking` từ trang payment return và `/auth/error`.
- Route `/notifications` được khai báo trùng.
- Hủy booking từ trang khách dùng update trạng thái, không đi qua service hủy đầy đủ về tồn kho/refund.
- Tạo booking chưa thấy kiểm tra trùng lịch ngay trong service; việc tránh trùng hiện phụ thuộc một phần vào dữ liệu/filter phía client và query danh sách phòng.
- Áp/gỡ voucher sau khi booking đã tồn tại chưa đồng bộ đầy đủ `VoucherUsage`.
- Model Room chỉ có `AVAILABLE`/`LOCK`, trong khi một số UI/component có kỳ vọng thêm trạng thái như occupied/maintenance.
- Logic dashboard/payment/refund còn các điểm cần kiểm thử và xác nhận nghiệp vụ.
- README frontend vẫn là mẫu Vite; README backend có nội dung không còn khớp hoàn toàn code thực tế.

### 9.3. Phần chưa có

- Module notification backend và real-time notification.
- Chat hoặc chatbot/AI.
- Email/SMS thực tế.
- Module hóa đơn hoàn chỉnh.
- Endpoint refresh token.
- Bộ test tự động thực tế; CI hiện cho phép không có test.
- Workflow deploy frontend riêng.
- Tài liệu OpenAPI/Swagger.
- Cơ chế authorization backend đầy đủ theo từng vai trò/từng khách sạn.

### 9.4. Rủi ro kỹ thuật cần ưu tiên trước demo/production

1. Khóa các route ghi dữ liệu phòng và gắn authorization cho toàn bộ module quản trị.
2. Chuẩn hóa role (`Admin`/`Staff`/`Customer` so với chữ thường) và loại bỏ các role không có trong dữ liệu nếu không dùng.
3. Kiểm tra chống double-booking ở backend trong transaction, không chỉ dựa vào UI.
4. Đồng nhất luồng hủy booking, hoàn kho, xóa charge và refund.
5. Hoàn thiện hoặc bỏ cơ chế refresh token ở frontend.
6. Kiểm thử VNPay/IPN, payment nhiều lần, đặt cọc và refund.
7. Đồng bộ contract query/response giữa các màn hình và API.
8. Bổ sung test cho auth, booking overlap, voucher limits, tồn kho, payment và phân quyền.

## 10. Điểm khác biệt so với các hệ thống đặt phòng khách sạn phổ biến

Trong phạm vi code, các điểm có thể xem là nổi bật so với một website chỉ làm chức năng đặt phòng đơn giản gồm:

- Kết hợp cổng đặt phòng cho khách và back-office vận hành khách sạn trong cùng hệ thống.
- Hỗ trợ cấu trúc nhiều khách sạn, nhân viên gắn theo khách sạn, loại phòng và phòng.
- Kho được liên kết trực tiếp với sản phẩm/dịch vụ phát sinh của booking: thêm/xóa/sửa charge có thể tạo hoặc hoàn tác giao dịch kho và tính lại tổng tiền.
- Voucher có nhiều quy tắc: phạm vi áp dụng, giới hạn tổng, giới hạn theo người, đơn tối thiểu, trần giảm và thời gian hiệu lực.
- Có mô hình đặt cọc/thanh toán đủ, nhiều phương thức và lịch sử charge/refund.
- Dashboard kết hợp doanh thu, chi phí, booking, phòng, review và cảnh báo tồn kho.

Tuy nhiên, code không cung cấp nghiên cứu đối thủ, tuyên bố giá trị độc nhất, dữ liệu thị trường hoặc tiêu chí so sánh định lượng. Vì vậy, **điểm khác biệt cạnh tranh thực sự so với các hệ thống phổ biến: Chưa rõ, cần bổ sung thủ công**. Các ý trên chỉ là khác biệt về phạm vi chức năng quan sát được trong mã nguồn, không phải kết luận về lợi thế thị trường.
