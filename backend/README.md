# My Hotel Backend API

Backend API cho hệ thống quản lý khách sạn, xây dựng bằng Node.js + Express + Sequelize + MySQL.  
Project tổ chức theo kiến trúc module (`model`/`service`/`controller`/`routes`/`validation`) để tách biệt business logic, dễ mở rộng và bảo trì.

## 🎯 1) Tiêu đề & mô tả dự án

- **Tên project (`package.json > name`)**: `my_hotel_backend`
- **Mục đích chính**:
  - Cung cấp API cho các nghiệp vụ khách sạn: người dùng, vai trò, khách sạn, phòng, booking, hóa đơn, thanh toán, kho vật tư, voucher, thông báo...
  - Hỗ trợ xác thực JWT, validation dữ liệu, soft-delete (`paranoid`) và thống kê theo từng module.

## 🧰 2) Công nghệ sử dụng

### Runtime dependencies

| Thư viện | Version | Vai trò |
|---|---|---|
| `bcrypt` | `^6.0.0` | Hash mật khẩu |
| `body-parser` | `^2.2.0` | Parse request body |
| `cors` | `^2.8.5` | CORS policy |
| `dotenv` | `^17.2.2` | Đọc biến môi trường |
| `express` | `^5.1.0` | HTTP framework |
| `express-session` | `^1.18.2` | Session middleware |
| `express-validator` | `^7.0.1` | Validate input |
| `ioredis` | `^5.8.0` | Redis client (hiện chưa dùng trực tiếp trong code) |
| `jsonwebtoken` | `^9.0.2` | JWT auth |
| `moment` | `^2.30.1` | Xử lý thời gian (VNPay helper) |
| `mysql2` | `^3.15.1` | Driver MySQL |
| `node-cron` | `^4.2.1` | Cron jobs (chưa thấy dùng trực tiếp) |
| `passport` | `^0.7.0` | Auth middleware framework (chưa thấy dùng trực tiếp) |
| `passport-google-oauth20` | `^2.0.0` | Google OAuth (chưa thấy route tích hợp) |
| `sequelize` | `^6.37.7` | ORM |
| `socket.io` | `^4.8.1` | Realtime (chưa thấy dùng trực tiếp) |
| `uuid` | `^13.0.0` | UUID |
| `winston` | `^3.17.0` | Logging (chưa thấy config logger riêng) |

### Dev dependencies

| Thư viện | Version | Vai trò |
|---|---|---|
| `jest` | `^29.7.0` | Test framework |
| `nodemon` | `^3.1.10` | Auto-reload khi dev |
| `sequelize-cli` | `^6.6.3` | CLI migration/seeding |

## 🗂️ 3) Cấu trúc thư mục (tree + chú thích)

```text
myhotel-backend/
├── package.json                      # Thông tin project, scripts, dependencies
├── yarn.lock                         # Lock dependency của Yarn
├── .env                              # Biến môi trường đang dùng local (không có .env.example)
├── .sequelizerc                      # Cấu hình đường dẫn cho sequelize-cli
├── .yarnrc.yml                       # Cấu hình Yarn (nodeLinker: node-modules)
├── ecosystem.config.cjs              # Cấu hình chạy bằng PM2
├── deploy.sh                         # Script deploy
├── condo_api_collection.json         # Bộ sưu tập API (Postman/collection)
├── src/
│   ├── app/
│   │   ├── start.js                  # Entry point khởi động server
│   │   ├── server.js                 # Lifecycle server + graceful shutdown
│   │   └── app.js                    # Cấu hình Express, middleware, routes, error handler
│   ├── config/
│   │   ├── config.js                 # DB config theo NODE_ENV cho sequelize-cli/runtime
│   │   ├── sequelize.js              # Khởi tạo Sequelize instance + testConnection
│   │   └── database.js               # Export sequelize + nạp associations
│   ├── routes/
│   │   └── index.js                  # Router tổng: health + mount /api/*
│   ├── middlewares/
│   │   ├── auth.middleware.js        # JWT authenticate/authorize
│   │   └── validation.middleware.js  # Chuẩn hóa lỗi validate
│   ├── models/
│   │   └── associations-setup.js     # Khai báo quan hệ Sequelize giữa các model
│   ├── utils/
│   │   └── vnpay.js                  # Tạo URL thanh toán + verify callback VNPay
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.model.js (nếu có theo module)
│   │   │   ├── auth.service.js
│   │   │   ├── auth.controller.js
│   │   │   ├── auth.routes.js
│   │   │   ├── auth.validation.js
│   │   │   └── index.js
│   │   ├── users/                    # user.model/service/controller/routes/validation/index
│   │   ├── roles/                    # role.model/service/controller/routes/validation/index
│   │   ├── hotels/                   # hotel.model/service/controller/routes/validation/index
│   │   ├── hotel-staff/              # hotel-staff.model/service/controller/routes/validation/index
│   │   ├── room-types/               # room-type.model/service/controller/routes/validation/index
│   │   ├── rooms/                    # room.model/service/controller/routes/validation/index
│   │   ├── room-images/              # room-image.model/service/controller/routes/validation/index
│   │   ├── bookings/                 # booking.model/service/controller/routes/validation/index
│   │   ├── booking-charges/          # booking-charge.model/service/controller/routes/validation/index
│   │   ├── vouchers/                 # voucher.model/service/controller/routes/validation/index
│   │   ├── voucher-usages/           # voucher-usage.model/service/controller/routes/validation/index
│   │   ├── invoices/                 # invoice.model/service/controller/routes/validation/index
│   │   ├── payments/                 # payment.model/service/controller/routes/validation/index
│   │   ├── reviews/                  # review.model/service/controller/routes/validation/index
│   │   ├── supply-items/             # supply-item.model/service/controller/routes/validation/index
│   │   ├── hotel-items/              # hotel-item.model/service/controller/routes/validation/index
│   │   ├── inventories/              # inventory.model/service/controller/routes/validation/index
│   │   ├── inventory-transactions/   # inventory-transaction.model/service/controller/routes/validation/index (+ bookingChargeId link)
│   │   ├── expense-vouchers/         # expense-voucher.model/service/controller/routes/validation/index
│   │   └── vnpay/                    # vnpay.controller/routes
│   └── database/
│       ├── migrations/               # File tạo bảng/quan hệ DB theo thời gian
│       └── seeders/
│           ├── index.js              # Export danh sách seeder
│           ├── run-seed.js           # Chạy seeder theo thứ tự custom
│           └── models/               # 01..20 seed dữ liệu mẫu cho từng bảng
└── README.md                         # Tài liệu project (file này)
```

## 🧩 4) Mục đích chi tiết của từng file/thư mục quan trọng

> Bảng này dựa trên code thực tế đã đọc từ project.

| Đường dẫn | Loại | Mô tả chi tiết |
|---|---|---|
| `src/app/start.js` | Entry point | Khởi tạo `Server` và gọi `start()`, fail thì `process.exit(1)` |
| `src/app/app.js` | Core app | Setup CORS, parser, session, request logging, mount routes, 404/global error |
| `src/app/server.js` | Core app | Chạy HTTP server, `sequelize.sync()` ở dev, graceful shutdown, xử lý signal/exception |
| `src/routes/index.js` | Router tổng | Mount toàn bộ module dưới `/api`, có `GET /health`, fallback API 404 |
| `src/config/config.js` | Config | Mapping cấu hình DB theo `development/test/production` từ `process.env` |
| `src/config/sequelize.js` | Config | Khởi tạo Sequelize instance, pool, timezone, define options, `testConnection()` |
| `src/config/database.js` | Config | Export `sequelize`, `testConnection`, và nạp `associations-setup.js` |
| `src/models/associations-setup.js` | Model relation | Khai báo quan hệ giữa tất cả model (FK, hasMany, belongsTo...) |
| `src/middlewares/auth.middleware.js` | Middleware | JWT authenticate + helper `authorize`, `adminOnly`, `adminOrModerator` |
| `src/middlewares/validation.middleware.js` | Middleware | Chạy validators và trả lỗi chuẩn hóa khi input không hợp lệ |
| `src/utils/vnpay.js` | Utility | Ký HMAC SHA512, tạo URL thanh toán VNPay, verify chữ ký callback |
| `src/modules/auth/*` | Module nghiệp vụ | Đăng ký, đăng nhập, reset password, đổi mật khẩu |
| `src/modules/users/*` | Module nghiệp vụ | CRUD user + thống kê user |
| `src/modules/roles/*` | Module nghiệp vụ | CRUD role + thống kê role |
| `src/modules/hotels/*` | Module nghiệp vụ | CRUD hotel; các API list/get đang public, mutate cần auth |
| `src/modules/hotel-staff/*` | Module nghiệp vụ | CRUD thông tin nhân sự khách sạn |
| `src/modules/room-types/*` | Module nghiệp vụ | CRUD loại phòng |
| `src/modules/rooms/*` | Module nghiệp vụ | CRUD phòng + thống kê (hiện auth đang bị comment trong route) |
| `src/modules/room-images/*` | Module nghiệp vụ | Quản lý ảnh phòng, ảnh chính, thứ tự hiển thị |
| `src/modules/bookings/*` | Module nghiệp vụ | CRUD booking + thống kê booking |
| `src/modules/booking-charges/*` | Module nghiệp vụ | Quản lý các khoản phụ thu cho booking |
| `src/modules/vouchers/*` | Module nghiệp vụ | CRUD voucher + apply/remove voucher cho booking |
| `src/modules/voucher-usages/*` | Module nghiệp vụ | Theo dõi lịch sử dùng voucher, kiểm tra user đã dùng chưa |
| `src/modules/invoices/*` | Module nghiệp vụ | CRUD invoice + đồng bộ invoice từ booking |
| `src/modules/payments/*` | Module nghiệp vụ | CRUD payment + cập nhật trạng thái thanh toán |
| `src/modules/reviews/*` | Module nghiệp vụ | CRUD review |
| `src/modules/supply-items/*` | Module nghiệp vụ | CRUD danh mục vật tư |
| `src/modules/hotel-items/*` | Module nghiệp vụ | CRUD danh mục item dịch vụ/sản phẩm của hotel |
| `src/modules/inventories/*` | Module nghiệp vụ | CRUD tồn kho |
| `src/modules/inventory-transactions/*` | Module nghiệp vụ | CRUD giao dịch nhập/xuất kho; có thể gắn `bookingChargeId` khi phát sinh từ phụ phí |
| `src/modules/expense-vouchers/*` | Module nghiệp vụ | CRUD phiếu chi |
| `src/modules/vnpay/*` | Module tích hợp | Endpoint tạo payment URL, nhận return/IPN, xem trạng thái payment |
| `src/database/migrations/*.cjs` | Database migration | Tạo schema các bảng nghiệp vụ (roles, users, hotels... room-images) |
| `src/database/seeders/models/*.js` | Seeder | Dữ liệu mẫu cho role/user/hotel/room/... đến review |
| `src/database/seeders/run-seed.js` | Seeder runner | Chạy tuần tự các seeder custom theo script `db:seed` |
| `.sequelizerc` | Tooling | Trỏ đường dẫn migration/seeder/config cho `sequelize-cli` |
| `ecosystem.config.cjs` | Deploy/runtime | Cấu hình chạy app với PM2 |
| `.github/workflows/deploy.yml` | CI/CD | Workflow deploy |

## ⚙️ 5) Cài đặt môi trường

### 5.1 Yêu cầu hệ thống

- **Node.js**: `package.json` **không khai báo `engines`**, nên nên dùng bản LTS mới (khuyến nghị Node.js 18+ hoặc 20+).
- **Yarn**: project dùng `yarn.lock`, `.yarnrc.yml` đặt `nodeLinker: node-modules` (khuyến nghị Yarn 1.22+ hoặc Yarn Berry có node-modules linker).
- **Database**: **MySQL** (dựa trên `mysql2` + `DB_DIALECT=mysql`).

### 5.2 Cài dependencies

```bash
yarn install
```

### 5.3 Cấu hình biến môi trường

> Project hiện **không có `.env.example`**. Bạn cần tự tạo `.env` ở thư mục gốc.

```bash
cp .env .env.local
# hoặc tạo mới file .env nếu bạn chưa có
```

Nội dung biến môi trường cần thiết (rút ra từ code):

| Biến | Bắt buộc | Ví dụ | Ý nghĩa |
|---|---|---|---|
| `NODE_ENV` | Có | `development` | Môi trường chạy app |
| `PORT` | Có | `6865` | Cổng server |
| `CLIENT_URL` | Có | `http://localhost:5177` | URL frontend cho CORS/redirect payment |
| `SESSION_SECRET` | Có | `replace-with-strong-secret` | Secret cho `express-session` |
| `JWT_SECRET` | Có | `replace-with-strong-secret` | Secret ký JWT |
| `JWT_EXPIRES_IN` | Có | `7d` | Thời hạn access token |
| `JWT_REFRESH_EXPIRES_IN` | Có | `30d` | Thời hạn refresh token |
| `DB_HOST` | Có | `127.0.0.1` | Host MySQL |
| `DB_PORT` | Có | `3306` | Port MySQL |
| `DB_NAME` | Có | `myhotel_db` | Tên database |
| `DB_USERNAME` | Có | `root` | User DB |
| `DB_PASSWORD` | Có | `` | Password DB |
| `DB_DIALECT` | Có | `mysql` | Dialect cho Sequelize |
| `VNP_TMN_CODE` | Nếu dùng VNPay | `YOUR_TMN_CODE` | Mã terminal VNPay |
| `VNP_HASH_SECRET` | Nếu dùng VNPay | `YOUR_HASH_SECRET` | Secret tạo/kiểm tra chữ ký VNPay |
| `VNP_URL` | Nếu dùng VNPay | `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html` | URL cổng thanh toán |
| `VNP_RETURN_URL` | Nếu dùng VNPay | `http://localhost:6865/api/payment-vnpay/vnpay-return` | Callback return URL |

Biến đang có trong `.env` nhưng chưa thấy code dùng trực tiếp: `EMAIL_*`, `REDIS_*`, `MAX_FILE_SIZE`, `UPLOAD_PATH`, `RATE_LIMIT_*`, `VNP_IPN_URL`.

## 📜 6) Các lệnh scripts

| Lệnh | Mô tả | Khi nào dùng |
|---|---|---|
| `yarn start` | Chạy server production qua `node src/app/start.js` | Chạy môi trường thật hoặc kiểm tra gần production |
| `yarn dev` | Chạy server dev với `nodemon` auto-reload | Khi phát triển tính năng |
| `yarn test` | Chạy test bằng `jest` | Trước khi merge/deploy |
| `yarn migrate` | Chạy migration DB (`sequelize-cli db:migrate`) | Sau khi thêm/sửa migration |
| `yarn migrate:undo` | Rollback migration gần nhất | Khi migration lỗi hoặc cần quay lại schema |
| `yarn db:seed` | Chạy seed qua script custom `run-seed.js` | Tạo dữ liệu mẫu ban đầu |
| `yarn seed:undo` | Undo toàn bộ seed (`db:seed:undo:all`) | Dọn dữ liệu seed |
| `yarn db:create` | Tạo database | Setup project lần đầu |
| `yarn db:drop` | Xóa database | Reset môi trường local |
| `yarn db:reset` | `db:drop` + `db:create` + `migrate` + `db:seed` | Reset sạch DB để test lại toàn bộ |

## 🚀 7) Hướng dẫn chạy project từng bước

**Bước 1: Clone project**

```bash
git clone <repository-url>
cd myhotel-backend
```

**Bước 2: Cài dependencies**

```bash
yarn install
```

**Bước 3: Tạo và cấu hình file `.env`**

- Nếu đã có `.env` trong repo local, kiểm tra lại giá trị.
- Nếu chưa có, tạo file mới `.env` và điền các biến ở mục 5.3.
- Đặc biệt cập nhật: `DB_*`, `JWT_SECRET`, `SESSION_SECRET`, `CLIENT_URL`.

**Bước 4: Chuẩn bị database**

```bash
yarn db:create
yarn migrate
yarn db:seed
```

Nếu cần làm sạch hoàn toàn:

```bash
yarn db:reset
```

**Bước 5: Khởi động server**

```bash
yarn dev
```

hoặc:

```bash
yarn start
```

Kiểm tra nhanh:

- `GET /health`
- `GET /`

## 🌐 8) Các API Endpoint chính

- **Base URL local**: `http://localhost:<PORT>`
- **Base API prefix**: `/api`

| Method | Endpoint | Mô tả | Auth required? |
|---|---|---|---|
| `POST` | `/api/auth/register` | Đăng ký | Không |
| `POST` | `/api/auth/login` | Đăng nhập | Không |
| `POST` | `/api/auth/reset-password` | Đặt lại mật khẩu | Không |
| `PUT` | `/api/auth/change-password` | Đổi mật khẩu | Có (JWT) |
| `GET` | `/api/users` | Danh sách user | Có (JWT) |
| `POST` | `/api/users` | Tạo user | Có (JWT) |
| `GET` | `/api/users/:id` | Chi tiết user | Có (JWT) |
| `PUT` | `/api/users/:id` | Cập nhật user | Có (JWT) |
| `DELETE` | `/api/users/:id` | Xóa mềm user | Có (JWT) |
| `GET` | `/api/hotels` | Danh sách hotel | Không |
| `GET` | `/api/hotels/:id` | Chi tiết hotel | Không |
| `POST` | `/api/hotels` | Tạo hotel | Có (JWT) |
| `GET` | `/api/rooms` | Danh sách phòng | Không (auth đang comment) |
| `POST` | `/api/rooms` | Tạo phòng | Không (auth đang comment) |
| `GET` | `/api/bookings` | Danh sách booking | Có (JWT) |
| `POST` | `/api/bookings` | Tạo booking | Có (JWT) |
| `GET` | `/api/vouchers` | Danh sách voucher | Có (JWT) |
| `POST` | `/api/vouchers/apply/:bookingId` | Áp dụng voucher cho booking | Có (JWT) |
| `POST` | `/api/invoices/sync/:bookingId` | Đồng bộ invoice từ booking | Có (JWT) |
| `POST` | `/api/payment-vnpay/create-payment-url` | Tạo URL thanh toán VNPay | Không |
| `GET` | `/api/payment-vnpay/vnpay-return` | Callback return từ VNPay | Không |
| `POST` | `/api/payment-vnpay/vnpay-ipn` | Callback IPN từ VNPay | Không |

Ngoài các endpoint trên, project còn nhiều nhóm CRUD chuẩn tương tự:  
`roles`, `hotel-staff`, `room-types`, `reviews`, `supply-items`, `inventories`, `inventory-transactions`, `expense-vouchers`, `hotel-items`, `booking-charges`, `payments`, `voucher-usages`, `room-images`.

## 🛠️ 9) Lưu ý & troubleshooting

### Lỗi thường gặp

1. **Không kết nối được DB**
   - Kiểm tra `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DIALECT`.
   - Chạy lại `yarn db:create && yarn migrate`.

2. **JWT báo invalid/expired**
   - Kiểm tra `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`.
   - Đăng nhập lại để lấy token mới.

3. **CORS lỗi trên frontend**
   - Kiểm tra `CLIENT_URL` trong `.env`.
   - `app.js` đang whitelist một số localhost cố định; đảm bảo frontend đúng origin.

4. **Lệnh theo README cũ không chạy**
   - Dùng đúng script hiện tại: `yarn db:seed` (không phải `yarn seed`).
   - Base API hiện tại là `/api` (không phải `/api/v1`).

5. **VNPay callback lỗi chữ ký**
   - Kiểm tra `VNP_HASH_SECRET`, `VNP_TMN_CODE`, `VNP_RETURN_URL`.
   - Đảm bảo dữ liệu callback giữ nguyên để verify hash.

### Các điểm cần chú ý khi setup

- Project hiện **không có `tsconfig.json`** (code JavaScript ESM, không phải TypeScript).
- Project hiện **không có `.env.example`** chính thức.
- Trong `rooms` routes, middleware auth đang bị comment nên endpoint phòng đang public.
- Trong user routes, role guard (`adminOnly`, `adminOrModerator`) đã import nhưng chưa gắn vào route.

---

## 10) Trợ lý Gemini cho khách đặt phòng

### Cấu hình và API

Backend dùng `fetch` có sẵn từ Node.js 18 trở lên, đã kiểm thử bằng Node.js 22; không cần SDK mới. Thêm vào `.env` backend hoặc Environment của dịch vụ backend trên Render:

```dotenv
GEMINI_API_KEY=key_thu_nhat,key_thu_hai,key_thu_ba
```

Hệ thống tự bỏ khoảng trắng, key trống và key trùng. Không thêm các key này vào biến `VITE_*`, source code hoặc Git. Frontend chỉ gọi API My Hotel qua `VITE_API_URL` hiện có.

`POST /api/assistant/chat` nhận câu hỏi mới và các cặp hỏi/đáp trước đó. Khách chưa đăng nhập vẫn hỏi thông tin công khai; header `Authorization: Bearer <JWT>` là cần thiết để tra booking của chính mình.

```json
{
  "message": "Nhận 10/10/2026, trả 12/10/2026. Tổng tiền bao nhiêu?",
  "history": [
    { "role": "user", "text": "Tìm phòng cho 2 người tối đa 500000 đồng mỗi đêm" },
    { "role": "model", "text": "Có phòng giá 500000 đồng mỗi đêm. Bạn dự kiến ở ngày nào?" }
  ]
}
```

Response có dạng `{ success: true, data: { message, sources, modelUsed, usage, toolsUsed } }`. Giao diện hiển thị `message` và các thẻ `sources`; metadata phục vụ kiểm thử/chẩn đoán. Khi lỗi, API trả `{ success: false, message, code }` cùng HTTP status phù hợp.

### Luồng xử lý để giải thích khi bảo vệ đồ án

1. `HotelAssistant.jsx` giữ lịch sử trong bộ nhớ, gửi câu hỏi và các cặp `user/model` đã trả lời thành công. Không lưu hội thoại vào localStorage hoặc database. Đổi tài khoản sẽ tạo hội thoại mới.
2. `assistant.routes.js` xác minh JWT nếu có, kiểm tra đầu vào và giới hạn tần suất. `assistant.validation.js` chỉ nhận văn bản, không chấp nhận role `system` hay tool response do client dựng.
3. `assistant.service.js` tự tạo system instruction và gửi danh sách công cụ cho Gemini. Lượt đầu dùng chế độ `ANY`, buộc model chọn một công cụ tra cứu trước khi trả lời.
4. Gemini trả về **function call**, ví dụ `search_rooms` với `{ guests: 2, maxPricePerNight: 500000 }`. Backend kiểm tra tên/tham số, gọi `assistant.tools.js` để query MySQL qua Sequelize và lấy các trường được cho phép.
5. Backend gửi kết quả đọc dữ liệu bằng `functionResponse`. Gemini diễn đạt kết quả thành câu trả lời cho khách. Toàn bộ content của model, gồm `thoughtSignature` nếu có, được giữ nguyên trong vòng gọi công cụ của cùng model.
6. API trả câu trả lời và liên kết lấy từ ID trong database. Frontend escape nội dung bằng React và chỉ hiển thị liên kết nội bộ hợp lệ.

**Điểm cốt lõi:** model chọn công cụ và diễn đạt; backend quyết định quyền truy cập, thực thi query và cung cấp dữ liệu thật. Model không có mật khẩu DB, không chạy SQL tự do, không gọi endpoint quản trị.

| Công cụ | Nguồn và mục đích |
| --- | --- |
| `list_hotels` | Tên, địa chỉ, liên hệ và bãi đỗ xe từ Hotel |
| `search_rooms` | Room + RoomType + Hotel; lọc sức chứa, giá/đêm, tiện nghi, địa điểm và ngày |
| `get_room_details` | Tra một ID phòng đã lấy từ kết quả tìm kiếm |
| `get_booking_guide` | Hướng dẫn theo chức năng hiện có: đăng nhập, đặt phòng, voucher, VNPAY cọc 50%/toàn bộ/phần còn lại |
| `get_my_bookings` | Tối đa 5 booking của `req.user.id` đã xác minh; số tiền đã trả trừ các refund thành công |

Các công cụ chỉ đọc dữ liệu. Trợ lý hướng dẫn khách thao tác trên giao diện để tạo booking/thanh toán; không tự tạo, hủy, giữ phòng hoặc ghi nhận tiền.

### Giá và lịch phòng

Giá lấy từ `RoomType.pricePerNight`; tổng ước tính = giá/đêm × số đêm, chưa áp dụng voucher/dịch vụ. Chưa có đủ ngày nhận/trả thì kết quả chỉ là danh mục, không phải xác nhận phòng trống.

Khoảng ngày được tính theo GMT+7. Phòng `AVAILABLE` có booking `PENDING`, `CONFIRMED` hoặc `CHECKED_IN` sẽ bị loại nếu:

```text
booking.checkinDate < ngày_trả_mới
VÀ booking.checkoutDate > ngày_nhận_mới
```

Vì dùng bất đẳng thức nghiêm ngặt, ngày trả cũ trùng ngày nhận mới không tự tạo xung đột. Kết quả là lịch tại thời điểm query, không khóa/giữ phòng. Backend kiểm tra ngày có thật, nhận không trong quá khứ, trả sau nhận và tối đa 90 đêm.

Booking cá nhân luôn lọc `customerId` bằng JWT ở server, bỏ qua mọi `userId` do model/client gửi. Không gửi email cá nhân, ghi chú, mật khẩu, booking của khách khác hay dữ liệu nhân viên vào Gemini. Email liên hệ công khai của khách sạn vẫn có trong công cụ danh sách khách sạn. Các trường booking của chính khách được gửi tới Gemini để diễn đạt khi khách hỏi. Lịch sử là ngữ cảnh văn bản do client gửi, không được coi là chứng cứ về danh tính hoặc dữ liệu DB.

### Fallback và giới hạn

`assistant.config.js` giữ đúng thứ tự model trong yêu cầu:

```text
gemini-3.1-flash-lite → gemini-3.5-flash-lite → gemini-2.5-flash-lite
→ gemini-2.5-flash → gemini-3-flash → gemini-3.5-flash
→ gemini-3.6-flash → gemini-3.7-flash → gemini-3.8-flash
```

`gemini.client.js` gọi REST `generateContent` bằng header `x-goog-api-key`:

- HTTP 429 hoặc `RESOURCE_EXHAUSTED`: chuyển model kế tiếp; cooldown 60 giây tránh thử lại liên tục.
- HTTP 404: bỏ qua model chưa khả dụng, cooldown 1 giờ.
- HTTP 400: dừng, không fallback vì đây là lỗi payload.
- HTTP 401/403: thử key kế tiếp. Key được luân phiên theo request; mỗi key vẫn duyệt chuỗi model theo đúng thứ tự.
- Mạng/5xx: thử model kế tiếp trong thời gian còn lại. Hết chuỗi/key hoặc hết thời gian thì trả thông báo quá tải thân thiện.

Nếu lỗi xảy ra giữa các bước gọi công cụ, model mới bắt đầu lại từ lịch sử văn bản ban đầu và đọc lại dữ liệu. Không chuyển thought signature của model cũ sang model mới. Việc đọc lại an toàn vì công cụ không ghi dữ liệu.

Quota được Google áp dụng **theo project**, không phải độc lập theo API key. Nhiều key trong cùng project không nhân quota lên. Các mức RPM/RPD trong prompt tham khảo không được hardcode; kiểm tra hạn mức thực tế trong Google AI Studio. Model chưa mở cho project có thể trả 404. Xem [tài liệu quota](https://ai.google.dev/gemini-api/docs/rate-limits), [generateContent](https://ai.google.dev/api/generate-content) và [thought signatures](https://ai.google.dev/gemini-api/docs/thought-signatures).

Giới hạn hiện tại: câu hỏi 2.000 ký tự; tối đa 10 cặp lịch sử và tổng 24.000 ký tự; 4 vòng công cụ, mỗi vòng tối đa 4 lệnh; mỗi lần gọi Google tối đa 15 giây, toàn request tối đa khoảng 80 giây cộng thời gian query DB. Frontend timeout 95 giây. Chat giới hạn 10 câu/phút/IP, 1 request đang xử lý/IP, tối đa 4 request đồng thời trên một tiến trình. Rate limit/cooldown được lưu trong bộ nhớ và reset khi backend khởi động lại.

### Kiểm thử và demo

```bash
npm run test:assistant
```

Bộ kiểm tra dùng HTTP/DB giả lập, không tiêu quota: lịch sử, key dấu phẩy, fallback 429/400/401/404, cách lọc lịch trùng, quyền booking, refund, thought signature, lỗi DB và giới hạn vòng gọi công cụ.

Chạy backend và frontend, mở trang khách hàng, bấm **Hỏi trợ lý**. Có thể demo lần lượt: “Tìm phòng cho 2 người tối đa 500000 đồng/đêm” → bổ sung ngày nhận/trả → hỏi tổng tiền → hỏi cách đặt cọc. Khách đã đăng nhập có thể hỏi “Các phòng tôi đã đặt còn phải thanh toán bao nhiêu?”. Giá và câu trả lời thay đổi theo dữ liệu hiện có.

Trên production cần triển khai code này lên backend/ frontend và cấu hình `GEMINI_API_KEY` trong Environment của Render. File `.env` local không tự được chuyển lên Render. Không cần thêm API key vào Vercel.

## 📌 Ghi chú thêm

- License: `MIT`
- Author: `GreenHouse Team`
