import {rateLimit} from 'express-rate-limit';
import createHttpError from '../utils/createHttpError.js';

const MINUTE = 60 * 1000;

const createLimiter = (options) => rateLimit({
    standardHeaders: 'draft-8', // gửi header RateLimit cho client biết còn bao nhiêu lượt
    legacyHeaders: false,
    handler: (req, res, next) => {
        next(createHttpError(429, 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút'));
    },
    ...options,
});

// Cả website: tối đa 300 request mỗi phút từ một địa chỉ IP
export const globalLimiter = createLimiter({windowMs: MINUTE, limit: 300});

// Chống dò mật khẩu: 10 lần SAI trong 15 phút. Đăng nhập đúng không bị tính
export const passwordLimiter = createLimiter({
    windowMs: 15 * MINUTE,
    limit: 10,
    skipSuccessfulRequests: true, // status < 400 thì không tính
});

// Chống tạo tài khoản hàng loạt
export const registerLimiter = createLimiter({windowMs: 60 * MINUTE, limit: 20});
