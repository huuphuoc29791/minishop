// Một client ĐỘC LẬP dùng JWT (thay cho demo 10 của buổi 12).
// Mở server trước (npm run dev), rồi ở Terminal khác: node demos/12-api-client-jwt.js
const BASE = process.env.API_URL ?? 'http://localhost:3000';
const API = `${BASE}/api/v1`;

const request = async (method, path, {token, cookie, body} = {}) => {
    const headers = {};
    if (token) headers.authorization = `Bearer ${token}`;
    if (cookie) headers.cookie = cookie;
    if (body) headers['content-type'] = 'application/json';
    const res = await fetch(API + path, {
        method, headers, body: body && JSON.stringify(body),
    });
    const json = res.status === 204 ? {} : await res.json();
    const setCookie = res.headers.getSetCookie()[0]?.split(';')[0];
    return {status: res.status, cookie: setCookie, ...json};
};

// 1. Đăng nhập: Access Token trong JSON, Refresh Token trong cookie
const account = {email: 'an@minishop.test', password: 'khach12345'};
const login = await request('POST', '/auth/login', {body: account});
if (login.status !== 200) {
    console.log('Không đăng nhập được:', login.error);
    process.exit(1);
}
const token = login.data.accessToken;
console.log('1. Đăng nhập:', login.status, login.data.user.name);

// 2. Gửi kèm token
const me = await request('GET', '/auth/me', {token});
const noToken = await request('GET', '/auth/me');
console.log('2. Có token:', me.status, '| không có token:', noToken.status);

// 3. An không phải Admin
const denied = await request('POST', '/products', {token, body: {name: 'Thử'}});
console.log('3. An tạo sản phẩm:', denied.status, denied.error.code);

// 4. Đặt hàng. Gửi lại cùng checkoutId thì nhận lại đơn cũ
const cheapest = '/products?stock=in&sort=price-asc&limit=1';
const {data: products} = await request('GET', cheapest);
const body = {
    items: [{productId: products[0].id, quantity: 1}],
    shippingAddress: {
        fullName: 'Nguyễn An', phone: '0901234567', address: '12 Nguyễn Trãi, Quận 1',
    },
    expectedTotal: products[0].price,
    checkoutId: crypto.randomUUID(),
};
const order = await request('POST', '/orders', {token, body});
const again = await request('POST', '/orders', {token, body});
console.log('4. Đặt hàng:', order.status, order.data?.code ?? order.error,
    '| gửi lại:', again.data?.code);

// 5. Refresh Token Rotation: mỗi token chỉ đổi được một lần
const first = await request('POST', '/auth/refresh', {cookie: login.cookie});
const reuse = await request('POST', '/auth/refresh', {cookie: login.cookie});
const second = await request('POST', '/auth/refresh', {cookie: first.cookie});
console.log('5. Đổi lần 1:', first.status, '| dùng lại token cũ:', reuse.status,
    '| token mới sau đó:', second.status);
