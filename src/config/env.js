// Đọc biến môi trường MỘT lần ở đây; các file khác import từ module này.
// Biến được nạp từ file .env nhờ tùy chọn: node --env-file=.env
const REQUIRED = ['MONGODB_URI', 'SESSION_SECRET'];

for (const key of REQUIRED) {
    if (!process.env[key]) {
        throw new Error(`Thiếu biến môi trường ${key}. Hãy kiểm tra file .env`);
    }
}

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const PORT = Number(process.env.PORT ?? 3000);
export const MONGODB_URI = process.env.MONGODB_URI;
export const SESSION_SECRET = process.env.SESSION_SECRET;
