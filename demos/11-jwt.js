// Bên trong một JWT có gì, và vì sao sửa token thì bị phát hiện.
// Không cần database. Chạy: node demos/11-jwt.js
import {createHmac} from 'node:crypto';
import jwt from 'jsonwebtoken';

const SECRET = 'khoa-bi-mat-chi-dung-cho-demo-0123456789';
const decode = (part) => Buffer.from(part, 'base64url').toString();
const encode = (object) => Buffer.from(JSON.stringify(object)).toString('base64url');
const check = (label, token, secret = SECRET) => {
    try {
        jwt.verify(token, secret, {algorithms: ['HS256']});
        console.log(`${label}: HỢP LỆ`);
    } catch (err) {
        console.log(`${label}: bị từ chối (${err.message})`);
    }
};

const user = {sub: 'user-1', role: 'customer'};
const token = jwt.sign(user, SECRET, {expiresIn: '15m'});
const [header, payload, signature] = token.split('.');

console.log('1. Token:', token);
console.log('2. Header:', decode(header)); // đọc được mà KHÔNG cần khóa
console.log('   Payload:', decode(payload));

// 3. Tự tính lại chữ ký bằng module crypto: đúng là HMAC-SHA256 của 2 phần đầu
const mine = createHmac('sha256', SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
console.log('3. Tự tính chữ ký, có khớp không:', mine === signature);

check('4. Token gốc', token);

// 5. Kẻ tấn công sửa vai trò thành admin, giữ nguyên chữ ký
const admin = encode({...JSON.parse(decode(payload)), role: 'admin'});
check('5. Sửa payload', `${header}.${admin}.${signature}`);

// 6. Kẻ tấn công bỏ luôn chữ ký, khai báo "không dùng thuật toán nào"
check('6. alg = none', `${encode({alg: 'none', typ: 'JWT'})}.${admin}.`);

// 7. Ký bằng khóa khác
check('7. Khóa khác', jwt.sign({sub: 'user-1', role: 'admin'}, 'khoa-khac'));

// 8. Token đã hết hạn từ 10 giây trước
check('8. Hết hạn', jwt.sign({sub: 'user-1'}, SECRET, {expiresIn: -10}));
