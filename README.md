# MiniShop

Dự án xuyên suốt khóa học Backend Web Development with Node.js & Express.

## Cách chạy

Yêu cầu: Node.js 20.6 trở lên (dùng `--env-file`), MongoDB đang chạy trên máy.

```bash
npm install
cp .env.example .env   # sửa MONGODB_URI nếu cần
npm run seed           # xóa và nạp lại 3 danh mục, 30 sản phẩm vào database minishop_app
npm run dev
```

Mở http://localhost:3000

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy server, tự khởi động lại khi sửa code |
| `npm start` | Chạy server |
| `npm run seed` | Nạp lại dữ liệu mẫu (**xóa** dữ liệu cũ và ảnh đã tải lên) |
| `node --env-file=.env demos/01-crud.js` | Chạy các demo Mongoose trong `demos/` |

File `.env` và thư mục `uploads/` không đưa lên Git; `.env.example` là bản mẫu.

## Cấu trúc thư mục (buổi 9)

```text
minishop/
├── public/                    (css/style.css, images/no-image.svg; Bootstrap phục vụ tại /vendor/bootstrap)
├── src/
│   ├── config/                (paths, env: đọc biến môi trường, db: kết nối MongoDB)
│   ├── controllers/web/       (home, product, category, admin, admin-product, admin-category)
│   ├── data/shop-info.json    (thông tin cửa hàng)
│   ├── middlewares/           (logger, notFound, errorHandler, validateId, setLocals, uploadProductImages)
│   ├── models/                (Mongoose: product.model, category.model)
│   ├── routes/web/            (home, product, category, admin)
│   ├── services/              (product.service, category.service: logic nghiệp vụ)
│   ├── utils/                 (createHttpError, slugify, toFormErrors, productQuery, pageUrl, productImages)
│   ├── views/                 (EJS: partials, storefront, admin, errors)
│   └── app.js                 (cấu hình ứng dụng Express)
├── scripts/                   (seed.js và dữ liệu mẫu trong data/)
├── uploads/products/          (ảnh tải lên, tự tạo khi có ảnh đầu tiên, không đưa lên Git)
├── demos/                     (các ví dụ nhỏ trong bài)
├── .env.example               (mẫu biến môi trường)
├── server.js                  (khởi động server)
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

Virtual (không lưu trong MongoDB): `inStock`, `thumbnail` của Product; `productCount` của Category (virtual populate).

Lỗi `ValidationError` và trùng slug (mã `11000`) hiển thị trên form (422); id sai định dạng ObjectId bị `validateId` chặn (400).

## Danh sách route

| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/` | Trang chủ, sản phẩm nổi bật |
| GET | `/about`, `/contact` | Giới thiệu, liên hệ |
| GET | `/products` | Danh sách sản phẩm đang bán, có tìm kiếm, lọc, sắp xếp, phân trang |
| GET | `/products/:id` | Chi tiết sản phẩm (sản phẩm đang ẩn trả về 404) |
| GET | `/categories` | Danh sách danh mục |
| GET | `/categories/:id` | Danh mục và lưới sản phẩm, phân trang bằng `?page=` |
| GET | `/admin` | Trang tổng quan quản trị |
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

Form HTML gửi `PUT`, `DELETE` qua `POST ...?_method=PUT` nhờ `method-override`.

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
