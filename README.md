# MiniShop

Dự án xuyên suốt khóa học Backend Web Development with Node.js & Express.

## Cách chạy

Yêu cầu: Node.js 22 trở lên (Helmet 9 cần), MongoDB đang chạy trên máy dạng **Replica Set** (đặt hàng dùng Transaction, xem bên dưới).

```bash
npm install
cp .env.example .env   # sửa MONGODB_URI nếu cần, điền SESSION_SECRET, JWT_SECRET (xem bên dưới)
npm run seed           # xóa và nạp lại 3 danh mục, 30 sản phẩm vào database minishop_app
npm run seed:users     # xóa mọi tài khoản và nạp lại 4 tài khoản mẫu
npm run seed:orders    # xóa mọi đơn hàng và nạp lại 24 đơn mẫu (chạy sau 2 lệnh trên)
npm run dev
```

Mở http://localhost:3000. Tài liệu REST API: http://localhost:3000/api/docs

### Bật Replica Set

Transaction chỉ chạy trên Replica Set. Kiểm tra trong `mongosh`:

```js
rs.status().members[0].stateStr   // 'PRIMARY' là đạt
```

Nếu báo `not running with --replSet`, làm một lần duy nhất (dữ liệu cũ vẫn giữ nguyên):

1. Mở file cấu hình: macOS là `/opt/homebrew/etc/mongod.conf` (chip Apple) hoặc `/usr/local/etc/mongod.conf` (Intel); Windows là `mongod.cfg` trong thư mục `bin` của MongoDB.
2. Thêm vào cuối file:

   ```yaml
   replication:
     replSetName: rs0
   ```

3. Khởi động lại MongoDB (macOS: `brew services restart <tên trong brew services list>`; Windows: **Restart** dịch vụ **MongoDB Server**).
4. Chạy trong `mongosh`:

   ```js
   rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: 'localhost:27017' }] })
   ```

`MONGODB_URI` không phải đổi. MongoDB Atlas luôn là Replica Set. Chưa bật thì các trang khác vẫn chạy, riêng đặt hàng và hủy đơn báo lỗi 500.

### Tạo `SESSION_SECRET` và `JWT_SECRET`

`SESSION_SECRET` ký cookie của session, `JWT_SECRET` ký Access Token của API; mỗi chuỗi ít nhất 32 ký tự. Thiếu một trong hai, hoặc hai chuỗi giống nhau, thì server không khởi động. Chạy lệnh sau **hai lần** để có hai chuỗi khác nhau:

```bash
node -e "console.log(crypto.randomBytes(32).toString('hex'))"
```

Chép kết quả vào `.env`: `SESSION_SECRET=chuỗi-1`, `JWT_SECRET=chuỗi-2`. Đổi khóa thì mọi người phải đăng nhập lại.

`CORS_ORIGINS` là danh sách website được gọi API từ trình duyệt, cách nhau bằng dấu phẩy (mẫu: `http://localhost:5173`).

### Tài khoản mẫu

Chỉ dùng khi học trên máy cá nhân, tạo bằng `npm run seed:users`.

| Email | Mật khẩu | Vai trò | Ghi chú |
|---|---|---|---|
| `admin@minishop.test` | `admin12345` | admin | |
| `an@minishop.test` | `khach12345` | customer | |
| `binh@minishop.test` | `khach12345` | customer | |
| `chi@minishop.test` | `khach12345` | customer | Đang bị khóa |

### Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|:---:|---|
| `MONGODB_URI` | Có | Chuỗi kết nối MongoDB |
| `SESSION_SECRET`, `JWT_SECRET` | Có | Hai khóa khác nhau, tối thiểu 32 ký tự |
| `NODE_ENV` | Không | `development` (mặc định), `test`, `production` |
| `PORT` | Không | Mặc định 3000 |
| `TRUST_PROXY` | Khi có proxy | Số reverse proxy đứng trước ứng dụng, mặc định 0 |
| `LOG_LEVEL` | Không | Mặc định `info`; `debug` in cả truy vấn MongoDB |
| `CORS_ORIGINS` | Không | Website được gọi API, cách nhau bằng dấu phẩy |

### Các lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy server, tự khởi động lại khi sửa code |
| `npm start` | Chạy server |
| `npm run seed` | Nạp lại dữ liệu mẫu (**xóa** dữ liệu cũ và ảnh đã tải lên) |
| `npm run seed:users` | Nạp lại tài khoản mẫu (**xóa** mọi tài khoản, không đụng sản phẩm và danh mục) |
| `npm run seed:orders` | Nạp lại 24 đơn hàng mẫu của An và Bình (**xóa** mọi đơn hàng, không đụng tồn kho) |
| `node --env-file=.env demos/01-crud.js` | Chạy các demo Mongoose trong `demos/` |
| `node demos/06-hashing.js` | Demo Encoding, Encryption, Hashing, bcrypt (không cần MongoDB) |
| `node --env-file=.env demos/07-last-item.js` | Demo hai khách cùng mua chiếc cuối cùng (cần Replica Set) |
| `node --env-file=.env demos/08-nosql-injection.js` | Demo NoSQL Injection và cách chặn |
| `node demos/09-attacker.js` | Trang giả mạo tại http://localhost:4000 để thử CSRF trên máy mình |
| `npm run db:indexes` | Làm index trong MongoDB khớp với Schema: tạo index mới, **xóa** index không còn khai báo |
| `npm run atlas:seed`, `npm run atlas:admin` | Nạp sản phẩm và tạo Admin đầu tiên cho database production (xem mục Triển khai) |
| `npm test` | Chạy Unit Test và Integration Test trên database riêng `minishop_test` (bị xóa sạch mỗi lần chạy, cần Replica Set) |
| `node demos/11-jwt.js` | Demo cấu trúc JWT, sửa token thì bị phát hiện (không cần MongoDB) |
| `node demos/12-api-client-jwt.js` | Một chương trình độc lập gọi REST API bằng JWT (mở server trước) |
| `node --env-file=.env demos/13-n-plus-1.js` | Demo truy vấn N+1 (chạy sau `npm run seed`) |
| `node --env-file=.env demos/14-explain.js` | Demo index với 50.000 sản phẩm giả (collection riêng, xong thì xóa) |
| `node demos/15-reverse-proxy.js` | Reverse Proxy tí hon: http://localhost:8080 chuyển tới cổng 3000 |
| `npx @redocly/cli lint docs/openapi.yaml` | Kiểm tra file tài liệu API (cảnh báo `license` có thể bỏ qua) |

File `.env`, `.env.atlas` và thư mục `uploads/` không đưa lên Git; `.env.example` là bản mẫu. `.env.test` chỉ chứa khóa để thử nên được đưa lên Git.

## Cấu trúc thư mục (buổi 14)

```text
minishop/
├── public/                    (css/style.css, js/confirm.js, images/no-image.svg; Bootstrap phục vụ tại /vendor/bootstrap)
├── src/
│   ├── config/                (paths, env: đọc biến môi trường, db: kết nối MongoDB, session, logger: Pino)
│   ├── controllers/
│   │   ├── web/               (trả HTML: home, product, category, auth, user, cart, order,
│   │   │                       admin, admin-product, admin-category, admin-user, admin-order)
│   │   └── api/               (trả JSON: product, category, auth, order, admin-order)
│   ├── data/shop-info.json    (thông tin cửa hàng)
│   ├── middlewares/           (requestLogger, notFound, errorHandler, validateId, setLocals, uploadProductImages,
│   │                           loadFlash, loadCurrentUser, auth: requireAuth, requireGuest, requireRole, requireSelfOrAdmin,
│   │                           securityHeaders: Helmet và CSP, csrf, rateLimit,
│   │                           apiAuth: đọc Access Token, cors, requireJson, apiErrorHandler: dành cho API)
│   ├── models/                (Mongoose: product.model, category.model, user.model, order.model, refresh-token.model)
│   ├── routes/                (health: /health/live, /health/ready)
│   │   ├── web/               (home, product, category, auth, user, cart, order, admin)
│   │   └── api/               (docs: Swagger UI; v1: index, auth, product, category, order, admin)
│   ├── services/              (product, category, auth, token, user, cart, order, report: logic nghiệp vụ)
│   ├── utils/                 (createHttpError, createFormError, toFormErrors, slugify, productQuery, pageUrl,
│   │                           productImages, password, session, flashRedirect, toText, stockMessage,
│   │                           describeError, accessToken, toProductJson, toCategoryJson, toUserJson, toOrderJson)
│   ├── validators/            (password, api, auth, order: kiểm tra body JSON, product-query: kiểm tra Query String của API)
│   ├── views/                 (EJS: partials, storefront, auth, users, admin, errors)
│   └── app.js                 (cấu hình ứng dụng Express)
├── scripts/                   (seed.js, seed-users.js, seed-orders.js, create-admin.js, sync-indexes.js và dữ liệu mẫu trong data/)
├── uploads/products/          (ảnh tải lên, tự tạo khi có ảnh đầu tiên, không đưa lên Git)
├── demos/                     (các ví dụ nhỏ trong bài)
├── tests/                     (unit, integration, helpers: chạy bằng npm test)
├── docs/openapi.yaml          (mô tả REST API theo OpenAPI 3.1)
├── postman/                   (Postman Collection của API)
├── .env.example               (mẫu biến môi trường)
├── .env.test                  (biến môi trường cho npm test)
├── .github/workflows/test.yml (GitHub Actions: tự chạy npm test khi push)
├── render.yaml                (cấu hình triển khai lên Render)
├── server.js                  (khởi động server, Graceful Shutdown)
└── package.json
```

## Controller – Service – Model

```text
Route ─▶ Middleware ─▶ Controller ─▶ Service ─▶ Model ─▶ MongoDB
                       (HTTP)        (nghiệp vụ)  (dữ liệu)
```

| Lớp | Làm | Không làm |
|---|---|---|
| Controller | Đọc `req`, gọi Service, chọn view, redirect, status code | Truy vấn database, dọn file |
| Service | Quy tắc nghiệp vụ, phối hợp Model và file ảnh, ném lỗi | Dùng `req`, `res` |
| Model | Schema, validation, hook, virtual, index | Biết về HTTP hoặc giao diện |

## Schema

**Category** (collection `categories`)

| Trường | Kiểu | Luật |
|---|---|---|
| `name` | String | bắt buộc, 2–50 ký tự, trim |
| `slug` | String | unique, lowercase, hook `pre('validate')` tự tạo từ `name` |
| `description` | String | tối đa 255 ký tự, mặc định `''` |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

**Product** (collection `products`)

| Trường | Kiểu | Luật |
|---|---|---|
| `name` | String | bắt buộc, 2–100 ký tự, trim |
| `slug` | String | unique, lowercase, hook `pre('validate')` tự tạo từ `name` |
| `price` | Number | bắt buộc, ≥ 1, số nguyên |
| `stock` | Number | bắt buộc, ≥ 0, số nguyên |
| `category` | ObjectId → `Category` | bắt buộc, danh mục phải tồn tại (validator bất đồng bộ), dùng `populate()` |
| `description` | String | tối đa 1000 ký tự, mặc định `''` |
| `isActive` | Boolean | mặc định `true` |
| `specs` | `[{ label, value }]` | Embedded Schema, không có `_id` riêng |
| `images` | `[String]` | đường dẫn ảnh, tối đa 5; ảnh đầu tiên là ảnh đại diện |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

**User** (collection `users`)

| Trường | Kiểu | Luật |
|---|---|---|
| `name` | String | bắt buộc, 2–50 ký tự, trim |
| `email` | String | bắt buộc, unique, lowercase, trim, tối đa 254 ký tự |
| `passwordHash` | String | bắt buộc, hash bcrypt, `select: false` |
| `passwordChangedAt` | Date | mặc định `null`; session đăng nhập trước thời điểm này hết hiệu lực |
| `role` | String | `customer` (mặc định) hoặc `admin` |
| `isActive` | Boolean | mặc định `true`; `false` là tài khoản bị khóa |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

**Order** (collection `orders`)

| Trường | Kiểu | Luật |
|---|---|---|
| `userId` | ObjectId → `User` | bắt buộc |
| `items` | `[{ productId, productName, unitPrice, quantity }]` | ít nhất 1 món; tên và giá **tại thời điểm mua** |
| `totalAmount` | Number | bắt buộc, server tự tính từ giá trong database |
| `shippingAddress` | `{ fullName, phone, address }` | bắt buộc; điện thoại 10 số bắt đầu bằng 0; địa chỉ 10–200 ký tự |
| `status` | String | `pending` (mặc định), `confirmed`, `shipping`, `delivered`, `cancelled` |
| `checkoutId` | String | unique, sparse; mã của một lần đặt hàng, chống đặt trùng |
| `paymentMethod` | String | `COD` |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

**RefreshToken** (collection `refreshtokens`), mỗi document là một lần đăng nhập qua API

| Trường | Kiểu | Luật |
|---|---|---|
| `userId` | ObjectId → `User` | bắt buộc |
| `tokenHash` | String | bắt buộc, unique, SHA-256 của token đang dùng được |
| `usedHashes` | `[String]` | các token đã đổi, để phát hiện token bị dùng lại |
| `expiresAt` | Date | bắt buộc, 7 ngày sau khi đăng nhập; TTL index tự xóa |

```text
pending ──▶ confirmed ──▶ shipping ──▶ delivered
   └────────────┴──▶ cancelled (hoàn kho)
```

Giỏ hàng không có collection riêng: lưu trong session dạng `[{ productId, quantity }]`, tên và giá luôn đọc mới từ database.

Session lưu trong collection `sessions` (do `connect-mongo` tạo), MongoDB tự xóa session hết hạn nhờ TTL index trên `expires`.

Virtual (không lưu trong MongoDB): `inStock`, `thumbnail` của Product; `productCount` của Category (virtual populate); `code` của Order.

Lỗi `ValidationError`, trùng slug và trùng email (mã `11000`) hiển thị trên form (422); id sai định dạng ObjectId bị `validateId` chặn (400).

## Danh sách route

| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/` | Trang chủ, sản phẩm nổi bật |
| GET | `/about`, `/contact` | Giới thiệu, liên hệ |
| GET | `/products` | Danh sách sản phẩm đang bán, có tìm kiếm, lọc, sắp xếp, phân trang |
| GET | `/products/:id` | Chi tiết sản phẩm (sản phẩm đang ẩn trả về 404) |
| GET | `/categories` | Danh sách danh mục |
| GET | `/categories/:id` | Danh mục và lưới sản phẩm, phân trang bằng `?page=` |
| GET, POST | `/register` | Đăng ký, xong thì tự đăng nhập (chỉ Guest) |
| GET, POST | `/login` | Đăng nhập, xong quay lại trang đang xem dở (chỉ Guest) |
| POST | `/logout` | Đăng xuất, xóa session |
| GET, PUT | `/password` | Đổi mật khẩu, đăng xuất các thiết bị khác (đã đăng nhập) |
| GET | `/users/:id` | Hồ sơ tài khoản (chủ tài khoản hoặc Admin) |
| GET | `/cart` | Giỏ hàng (chỉ Customer) |
| POST, PUT, DELETE | `/cart/:id` | Thêm, đổi số lượng (1–10), xóa sản phẩm `:id` trong giỏ |
| GET | `/orders/checkout` | Trang đặt hàng |
| POST | `/orders` | Đặt hàng: trừ kho và tạo đơn trong một Transaction |
| GET | `/orders`, `/orders/:id` | Đơn hàng của tôi, chi tiết đơn (đơn của người khác trả về 404) |
| PUT | `/orders/:id/cancel` | Khách hủy đơn đang chờ xác nhận, hoàn tồn kho |
| GET | `/admin` | Trang tổng quan quản trị, có số đơn hàng, doanh thu 6 tháng gần nhất và sản phẩm bán chạy |
| GET | `/health/live`, `/health/ready` | Health Check: tiến trình còn sống; đã kết nối được MongoDB (mất kết nối trả 503) |
| GET | `/admin/products` | Bảng quản lý sản phẩm, có tìm kiếm, lọc, sắp xếp, phân trang |
| GET | `/admin/products/create` | Form thêm sản phẩm |
| POST | `/admin/products` | Lưu sản phẩm mới, kèm tối đa 5 ảnh |
| GET | `/admin/products/:id/edit` | Form sửa sản phẩm |
| PUT | `/admin/products/:id` | Lưu thay đổi sản phẩm; có ảnh mới thì thay toàn bộ ảnh cũ |
| DELETE | `/admin/products/:id` | Xóa sản phẩm và file ảnh |
| GET | `/admin/categories` | Bảng quản lý danh mục |
| GET | `/admin/categories/create` | Form thêm danh mục |
| POST | `/admin/categories` | Lưu danh mục mới |
| GET | `/admin/categories/:id/edit` | Form sửa danh mục |
| PUT | `/admin/categories/:id` | Lưu thay đổi danh mục |
| DELETE | `/admin/categories/:id` | Xóa danh mục (không xóa được nếu còn sản phẩm) |
| GET | `/admin/users` | Danh sách người dùng |
| PUT | `/admin/users/:id/status` | Khóa, mở khóa tài khoản (không tự khóa được mình) |
| GET | `/admin/orders` | Danh sách đơn hàng, lọc `?status=`, phân trang `?page=` |
| GET | `/admin/orders/:id` | Chi tiết đơn hàng |
| PUT | `/admin/orders/:id/status` | Chuyển trạng thái đơn; hủy đơn thì hoàn tồn kho |

Form HTML gửi `PUT`, `DELETE` qua `POST ...?_method=PUT` nhờ `method-override`.

## REST API

Tài liệu và dùng thử: http://localhost:3000/api/docs (Swagger UI, đọc từ `docs/openapi.yaml`). Sửa API thì sửa file này trong cùng commit, rồi khởi động lại server.

| Method | Endpoint | Chức năng | Quyền |
|---|---|---|---|
| GET | `/api/v1/products` | Danh sách sản phẩm, có lọc và phân trang | Mọi người |
| GET | `/api/v1/products/:id` | Chi tiết (sản phẩm đang ẩn: chỉ Admin, người khác nhận 404) | Mọi người |
| POST | `/api/v1/products` | Tạo | Admin |
| PUT | `/api/v1/products/:id` | Thay thế toàn bộ, trường không gửi về mặc định | Admin |
| PATCH | `/api/v1/products/:id` | Sửa một phần | Admin |
| DELETE | `/api/v1/products/:id` | Xóa | Admin |
| GET | `/api/v1/categories` | Danh sách danh mục | Mọi người |
| GET | `/api/v1/categories/:id` | Chi tiết | Mọi người |
| POST | `/api/v1/categories` | Tạo | Admin |
| PATCH | `/api/v1/categories/:id` | Sửa một phần | Admin |
| DELETE | `/api/v1/categories/:id` | Xóa (còn sản phẩm thì trả 409) | Admin |
| POST | `/api/v1/auth/register` | Đăng ký | Mọi người |
| POST | `/api/v1/auth/login` | Đăng nhập: Access Token trong JSON, Refresh Token trong cookie | Mọi người |
| POST | `/api/v1/auth/refresh` | Đổi Refresh Token lấy cặp token mới | Có cookie Refresh Token |
| POST | `/api/v1/auth/logout` | Đăng xuất thiết bị này | Mọi người |
| POST | `/api/v1/auth/logout-all` | Đăng xuất mọi ứng dụng đang dùng API | Đã đăng nhập |
| GET | `/api/v1/auth/me` | Tài khoản đang đăng nhập | Đã đăng nhập |
| POST | `/api/v1/orders` | Đặt hàng | Customer |
| GET | `/api/v1/orders/me` | Đơn hàng của tôi | Customer |
| GET | `/api/v1/admin/orders` | Danh sách đơn, lọc `?status=`, có phân trang | Admin |
| PATCH | `/api/v1/admin/orders/:id/status` | Chuyển trạng thái đơn | Admin |

- Thành công: `{ "data": ... }`, danh sách có thêm `"meta": { page, limit, total, totalPages }`. Lỗi: `{ "error": { code, message, details } }`.
- `GET /api/v1/products` nhận các tham số lọc của `/products` (xem bên dưới), thêm `limit` (1–50, mặc định 10) và `status` (`active`, `hidden`; chỉ có tác dụng với Admin). Khác với website, tham số lạ hoặc giá trị sai trả **400**.

### Xác thực API

1. Gọi `POST /api/v1/auth/login` với `{ "email", "password" }`: nhận `accessToken` trong JSON, còn Refresh Token nằm trong cookie `httpOnly`.
2. Gửi token ở các request cần đăng nhập: header `Authorization: Bearer <accessToken>`, body là JSON. API không dùng session và CSRF Token của website.
3. Access Token (JWT) sống 15 phút. Hết hạn thì API trả 401, gọi `POST /api/v1/auth/refresh` để lấy token mới.

Refresh Token sống 7 ngày, mỗi lần dùng là đổi token mới. Token cũ bị dùng lại thì lần đăng nhập đó bị hủy.

### Kiểm thử

`npm test` chạy các file trong `tests/` bằng Node.js Test Runner và Supertest. Test đọc cấu hình từ `.env.test` và dùng database riêng `minishop_test`: tên phải kết thúc bằng `_test`, bị xóa sạch mỗi lần chạy. MongoDB phải là Replica Set.

### Postman

1. Trong Postman chọn **Import**, kéo thả `postman/minishop.postman_collection.json`.
2. Mở **MiniShop API**, tab **Variables**, kiểm tra `baseUrl` là `http://localhost:3000`.
3. Chạy `npm run seed` và `npm run seed:users`, mở server, rồi bấm **Run** để chạy cả bộ theo thứ tự.

## Quyền truy cập Admin Routes

Cả khu vực `/admin` được khóa tại một chỗ: `router.use(requireAuth, requireRole('admin'))` trong `admin.routes.js`.

| Route | Guest | Customer | Admin |
|---|---|---|---|
| `GET /admin` | 303 → `/login` | 403 | 200 |
| `GET /admin/products`, `/create`, `/:id/edit` | 303 → `/login` | 403 | 200 |
| `POST /admin/products` | 303 → `/login` | 403 | 303 (đã thêm) |
| `PUT`, `DELETE /admin/products/:id` | 303 → `/login` | 403 | 303 |
| `GET /admin/categories`, `/create`, `/:id/edit` | 303 → `/login` | 403 | 200 |
| `POST /admin/categories`; `PUT`, `DELETE /admin/categories/:id` | 303 → `/login` | 403 | 303 |
| `GET /admin/users` | 303 → `/login` | 403 | 200 |
| `PUT /admin/users/:id/status` | 303 → `/login` | 403 | 303 |
| `GET /admin/orders`, `/:id` | 303 → `/login` | 403 | 200 |
| `PUT /admin/orders/:id/status` | 303 → `/login` | 403 | 303 |

`/cart` và `/orders` chỉ dành cho Customer: Guest được chuyển tới `/login`, Admin nhận 403.

## Tham số lọc của `/products`

| Tham số | Giá trị | Ý nghĩa |
|---|---|---|
| `q` | chuỗi, tối đa 100 ký tự | Tìm theo tên, gõ không dấu vẫn ra (`ban phim`) |
| `categoryId` | ObjectId | Lọc theo danh mục |
| `minPrice`, `maxPrice` | số nguyên ≥ 0 | Khoảng giá |
| `stock` | `in`, `out` | Còn hàng, hết hàng |
| `sort` | `newest` (mặc định), `price-asc`, `price-desc`, `name-asc` | Sắp xếp |
| `page` | số nguyên ≥ 1 | Trang, 9 sản phẩm mỗi trang |

Giá trị sai được bỏ qua và dùng mặc định. `/admin/products` dùng cùng các tham số, thêm `status` (`active`, `hidden`) và hiển thị 10 sản phẩm mỗi trang.

## Upload ảnh

Chỉ nhận JPG, PNG, WebP; mỗi ảnh tối đa 2MB, mỗi sản phẩm tối đa 5 ảnh. Server tự đặt tên file, database chỉ lưu đường dẫn `/uploads/products/...`.

## Vận hành

- **Log** (Pino): mỗi request một dòng, kèm mã trong header `X-Request-Id`. Trang lỗi 500 và API trả về cùng mã đó để tra log. Không ghi header, mật khẩu, token.
- **Graceful Shutdown**: nhận `SIGTERM`, `SIGINT` thì làm nốt request đang xử lý rồi mới tắt, tối đa 10 giây.
- **Tối ưu**: nén response, cache file tĩnh ở production, danh mục trên menu giữ trong bộ nhớ 1 phút.
- **CI**: GitHub Actions chạy `npm audit` và `npm test` mỗi lần push.

### Triển khai

`render.yaml` mô tả server trên Render, database dùng MongoDB Atlas.

1. Tạo `.env.atlas` như `.env`, đặt `NODE_ENV=production`, `MONGODB_URI` của Atlas, thêm `ADMIN_EMAIL` và `ADMIN_PASSWORD` (ít nhất 12 ký tự).
2. Chạy `npm run atlas:seed` (chỉ nạp khi database còn trống) rồi `npm run atlas:admin`. Không chạy `seed:users` cho database thật.
3. Trên Render chọn **New > Blueprint**, chọn repository, nhập `MONGODB_URI`.

### Giới hạn đã biết

- Ảnh tải lên nằm trên đĩa của server, mất khi triển khai lại ở gói miễn phí.
- Thanh toán COD mô phỏng, chưa gửi email.

## Bảo mật

- **Helmet + CSP**: chỉ chạy JavaScript từ file của website, không dùng `onclick`, `onsubmit` trong HTML.
- **CSRF Token** (`csrf-sync`): mọi form `POST` có ô ẩn `_csrf` (API dùng Bearer Token nên không cần); thiếu hoặc sai trả về 403.
- **CORS**: chỉ website trong `CORS_ORIGINS` đọc được response của API từ trình duyệt.
- **Refresh Token**: database chỉ lưu hash; đổi mật khẩu thì mọi ứng dụng dùng API phải đăng nhập lại.
- **Rate Limiting**: 300 request mỗi phút; 10 lần sai mật khẩu trong 15 phút; 20 lần đăng ký mỗi giờ (tính theo IP).

### Báo cáo kiểm tra

| Rủi ro | Cách thử | Mong đợi | Kết quả thật |
|---|---|---|---|
| XSS | Mô tả sản phẩm là `<img src=x onerror="alert(1)">` | Hiện nguyên chữ | Đạt |
| CSRF | Gửi `POST /orders`, `/logout`, `/cart/:id` không có token | 403 | Đạt |
| NoSQL Injection | Gửi JSON `{"email":{"$gt":""}}` tới `/login`, kèm token hợp lệ | 401 | Đạt |
| Dò mật khẩu | Đăng nhập sai 11 lần | Lần 11 trả về 429 | Đạt |
| IDOR đơn hàng | Bình mở `/orders/<id đơn của An>` | 404 | Đạt |
| Sửa giá | Thêm `totalAmount=1` khi đặt hàng | Bị bỏ qua, server tự tính | Đạt |
| Upload sai loại | Gửi file chữ, khai báo là `a.png` | Bị từ chối | **Chưa đạt**: vẫn được nhận |
| Mass Assignment | Đăng ký kèm `role=admin` | Vẫn là `customer` | Đạt |
| Package | `npm audit` | `found 0 vulnerabilities` | Đạt (26/12/2026) |

Điểm còn yếu: bộ lọc upload tin loại file do trình duyệt khai báo. Rủi ro thấp vì chỉ Admin được upload, server tự đặt đuôi file và gửi header `nosniff`. Muốn chặn hẳn thì kiểm tra vài byte đầu của file.
