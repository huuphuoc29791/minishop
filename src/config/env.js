// Đọc biến môi trường MỘT lần ở đây; các file khác import từ module này.
// Biến được nạp từ file .env nhờ tùy chọn: node --env-file=.env
const REQUIRED = ['MONGODB_URI', 'SESSION_SECRET', 'JWT_SECRET'];

for (const key of REQUIRED) {
    if (!process.env[key]) {
        throw new Error(`Thiếu biến môi trường ${key}. Hãy kiểm tra file .env`);
    }
}

// Khóa ngắn dò được bằng máy tính cá nhân. HS256 cần tối thiểu 32 byte
for (const key of ['SESSION_SECRET', 'JWT_SECRET']) {
    if (process.env[key].length < 32) throw new Error(`${key} phải có ít nhất 32 ký tự`);
}
if (process.env.SESSION_SECRET === process.env.JWT_SECRET) {
    throw new Error('SESSION_SECRET và JWT_SECRET phải khác nhau');
}

// Đọc số nguyên không âm. Gõ nhầm thì dừng ngay, không âm thầm nhận NaN
const readNumber = (key, fallback) => {
    const number = Number(process.env[key] ?? fallback);
    if (!Number.isInteger(number) || number < 0) {
        throw new Error(`${key} phải là số nguyên không âm`);
    }
    return number;
};

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
if (!['development', 'test', 'production'].includes(NODE_ENV)) {
    throw new Error(`NODE_ENV không hợp lệ: ${NODE_ENV}`); // vd gõ nhầm "prodution"
}
export const IS_PRODUCTION = NODE_ENV === 'production';
export const PORT = readNumber('PORT', 3000);
// Số reverse proxy đứng trước ứng dụng. Chạy trên máy mình: 0
export const TRUST_PROXY = readNumber('TRUST_PROXY', 0);
// debug: in cả truy vấn MongoDB
export const LOG_LEVEL = process.env.LOG_LEVEL ?? 'info';
export const MONGODB_URI = process.env.MONGODB_URI;
export const SESSION_SECRET = process.env.SESSION_SECRET;
export const JWT_SECRET = process.env.JWT_SECRET;
// 'http://a.com, http://b.com' → ['http://a.com', 'http://b.com']
export const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? '')
    .split(',').map((origin) => origin.trim()).filter(Boolean);
