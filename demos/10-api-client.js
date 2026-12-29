// Một client ĐỘC LẬP gọi REST API của MiniShop, không dùng chung dòng code nào.
// Mở server trước (npm run dev), rồi ở Terminal khác: node demos/10-api-client.js
const BASE = process.env.API_URL ?? 'http://localhost:3000';
let cookie = '';
let csrfToken = '';

// Trình duyệt và Postman tự giữ cookie; fetch của Node.js thì không, nên phải tự làm
const request = async (method, path, body) => {
    const headers = {cookie, 'x-csrf-token': csrfToken};
    if (body) headers['content-type'] = 'application/json';
    const res = await fetch(BASE + path, {
        method, headers, body: body && JSON.stringify(body), redirect: 'manual',
    });
    for (const line of res.headers.getSetCookie()) cookie = line.split(';')[0];
    const isJson = res.headers.get('content-type')?.includes('application/json');
    return {status: res.status, ...(isJson ? await res.json() : {})};
};

const refreshToken = async () => {
    ({data: {csrfToken}} = await request('GET', '/api/v1/csrf-token'));
};

// 1. Khách đọc được dữ liệu mà không cần đăng nhập
const list = await request('GET', '/api/v1/products?q=chuot&sort=price-asc');
console.log('1. Tìm "chuot":', list.data.map((p) => `${p.name} (${p.price})`));

// 2. Ghi dữ liệu khi chưa đăng nhập
const denied = await request('POST', '/api/v1/products', {name: 'Thử'});
console.log('2. Chưa đăng nhập:', denied.status, denied.error.code);

// 3. Đăng nhập Admin. Session mới → phải lấy lại token
await refreshToken();
await request('POST', '/login', {email: 'admin@minishop.test', password: 'admin12345'});
await refreshToken();

// 4. Dữ liệu sai: API chỉ ra từng trường
const invalid = await request('POST', '/api/v1/products', {name: 'A', price: -5});
console.log('3. Dữ liệu sai:', invalid.status, invalid.error.details);

// 5. Tạo, sửa một phần, xóa
const {data: categories} = await request('GET', '/api/v1/categories');
const created = await request('POST', '/api/v1/products', {
    name: 'Demo API', price: 100000, stock: 5, categoryId: categories[0].id,
});
if (created.status !== 201) {
    console.log('Không tạo được:', created.error); // vd: lần chạy trước bị ngắt giữa chừng
    process.exit(1);
}
const url = `/api/v1/products/${created.data.id}`;
const patched = await request('PATCH', url, {price: 90000});
console.log('4. POST:', created.status, '| PATCH:', patched.status, patched.data.price);

// 6. Idempotency: xóa 2 lần, lần 2 báo 404 nhưng trạng thái server không đổi thêm
const first = await request('DELETE', url);
const second = await request('DELETE', url);
console.log('5. DELETE lần 1:', first.status, '| lần 2:', second.status);
