# MiniShop

Dự án xuyên suốt khóa học Backend Web Development with Node.js & Express.

## Cách chạy

Yêu cầu: Node.js 20.6 trở lên (dùng `--env-file`), MongoDB đang chạy trên máy.

```bash
npm install
cp .env.example .env   # sửa MONGODB_URI nếu cần
npm run seed           # xóa và nạp lại 3 danh mục, 6 sản phẩm vào database minishop_app
npm run dev
```

Mở http://localhost:3000

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy server, tự khởi động lại khi sửa code |
| `npm start` | Chạy server |
| `npm run seed` | Nạp lại dữ liệu mẫu (**xóa** dữ liệu cũ) |
| `node --env-file=.env demos/01-crud.js` | Chạy các demo Mongoose trong `demos/` |

File `.env` không đưa lên Git; `.env.example` là bản mẫu.

## Cấu trúc thư mục (buổi 8)

```text
minishop/
├── public/css/style.css       (CSS riêng, Bootstrap phục vụ tại /vendor/bootstrap)
├── src/
│   ├── config/                (paths, env: đọc biến môi trường, db: kết nối MongoDB)
│   ├── controllers/web/       (home, product, category, admin, admin-product, admin-category)
│   ├── data/shop-info.json    (thông tin cửa hàng)
│   ├── middlewares/           (logger, notFound, errorHandler, validateId, setLocals)
│   ├── models/                (Mongoose: product.model, category.model)
│   ├── routes/web/            (home, product, category, admin)
│   ├── utils/                 (createHttpError, slugify, toFormErrors)
│   ├── views/                 (EJS: partials, storefront, admin, errors)
│   └── app.js                 (cấu hình ứng dụng Express)
├── scripts/                   (seed.js và dữ liệu mẫu trong data/)
├── demos/                     (các ví dụ nhỏ trong bài)
├── .env.example               (mẫu biến môi trường)
├── server.js                  (khởi động server)
└── package.json
```

## Schema

**Category** (collection `categories`)

| Trường | Kiểu | Luật |
|---|---|---|
| `name` | String | bắt buộc, 2–50 ký tự, trim |
| `slug` | String | unique, lowercase, tạo từ `name` |
| `description` | String | tối đa 255 ký tự, mặc định `''` |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

**Product** (collection `products`)

| Trường | Kiểu | Luật |
|---|---|---|
| `name` | String | bắt buộc, 2–100 ký tự, trim |
| `slug` | String | unique, lowercase, tạo từ `name` |
| `price` | Number | bắt buộc, ≥ 1, số nguyên |
| `stock` | Number | bắt buộc, ≥ 0, số nguyên |
| `category` | ObjectId → `Category` | bắt buộc, danh mục phải tồn tại (validator bất đồng bộ), dùng `populate()` |
| `description` | String | tối đa 1000 ký tự, mặc định `''` |
| `isActive` | Boolean | mặc định `true` |
| `specs` | `[{ label, value }]` | Embedded Schema, không có `_id` riêng |
| `createdAt`, `updatedAt` | Date | tự thêm (`timestamps`) |

Lỗi `ValidationError` và trùng slug (mã `11000`) hiển thị trên form (422); id sai định dạng ObjectId bị `validateId` chặn (400).

## Danh sách route

| Method | Đường dẫn | Mô tả |
|---|---|---|
| GET | `/` | Trang chủ, sản phẩm nổi bật |
| GET | `/about`, `/contact` | Giới thiệu, liên hệ |
| GET | `/products` | Danh sách sản phẩm, lọc bằng `?categoryId=` |
| GET | `/products/:id` | Chi tiết sản phẩm |
| GET | `/categories` | Danh sách danh mục |
| GET | `/categories/:id` | Danh mục và lưới sản phẩm |
| GET | `/admin` | Trang tổng quan quản trị |
| GET | `/admin/products` | Bảng quản lý sản phẩm |
| GET | `/admin/products/create` | Form thêm sản phẩm |
| POST | `/admin/products` | Lưu sản phẩm mới |
| GET | `/admin/products/:id/edit` | Form sửa sản phẩm |
| PUT | `/admin/products/:id` | Lưu thay đổi sản phẩm |
| DELETE | `/admin/products/:id` | Xóa sản phẩm |
| GET | `/admin/categories` | Bảng quản lý danh mục |
| GET | `/admin/categories/create` | Form thêm danh mục |
| POST | `/admin/categories` | Lưu danh mục mới |
| GET | `/admin/categories/:id/edit` | Form sửa danh mục |
| PUT | `/admin/categories/:id` | Lưu thay đổi danh mục |
| DELETE | `/admin/categories/:id` | Xóa danh mục (không xóa được nếu còn sản phẩm) |

Form HTML gửi `PUT`, `DELETE` qua `POST ...?_method=PUT` nhờ `method-override`.
