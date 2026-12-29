// Đọc biến môi trường MỘT lần ở đây; các file khác import từ module này.
// Biến được nạp từ file .env nhờ tùy chọn: node --env-file=.env
const REQUIRED = ['MONGODB_URI', 'SESSION_SECRET', 'JWT_SECRET'];

for (const key of REQUIRED) {
    if (!process.env[key]) {
        throw new Error(`Thiếu biến môi trường ${key}. Hãy kiểm tra file .env`);
    }
}

// Khóa ngắn dò được bằng máy tính cá nhân. HS256 cần tối thiểu 32 byte
if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET phải có ít nhất 32 ký tự');
}

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const PORT = Number(process.env.PORT ?? 3000);
export const MONGODB_URI = process.env.MONGODB_URI;
export const SESSION_SECRET = process.env.SESSION_SECRET;
export const JWT_SECRET = process.env.JWT_SECRET;
// 'http://a.com, http://b.com' → ['http://a.com', 'http://b.com']
export const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? '')
    .split(',').map((origin) => origin.trim()).filter(Boolean);
