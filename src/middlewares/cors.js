import cors from 'cors';
import {CORS_ORIGINS} from '../config/env.js';

// Cho JavaScript của các website trong danh sách đọc được response của API
export const apiCors = cors({
    origin: CORS_ORIGINS, // allowlist, không dùng '*'
    credentials: true, // cho gửi kèm cookie chứa Refresh Token
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['Location', 'Retry-After'], // header mà client được đọc
    maxAge: 600, // trình duyệt nhớ kết quả preflight 10 phút
});

// Helmet cấm website khác nhúng tài nguyên. Ảnh sản phẩm là công khai nên mở riêng
export const allowCrossOriginImages = (req, res, next) => {
    res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
};
