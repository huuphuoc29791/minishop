import User from '../models/user.model.js';
import {verifyAccessToken} from '../utils/accessToken.js';
import createHttpError from '../utils/createHttpError.js';

// Đọc header "Authorization: Bearer <token>" → req.user.
// Không gửi token: là khách, đi tiếp. Gửi token sai hoặc hết hạn: báo 401 ngay
export const loadTokenUser = async (req, res, next) => {
    req.user = null;
    const header = req.get('authorization');
    if (!header) return next();

    const [scheme, token] = header.split(' ');
    if (scheme.toLowerCase() !== 'bearer' || !token) {
        throw createHttpError(401, 'Header phải có dạng: Bearer <token>', 'INVALID_TOKEN');
    }
    const {sub, iat} = verifyAccessToken(token);

    // Đọc lại từ database như website: khóa tài khoản, đổi vai trò có hiệu lực ngay
    const user = await User.findById(sub);
    // iat tính bằng giây. Token phát hành trước khi đổi mật khẩu → không nhận
    const isStale = iat < Math.floor(user?.passwordChangedAt?.getTime() / 1000);
    if (!user?.isActive || isStale) {
        throw createHttpError(401, 'Access Token không còn hiệu lực', 'INVALID_TOKEN');
    }
    req.user = user;
    next();
};

// Bắt buộc đã đăng nhập. API không chuyển hướng tới /login mà trả 401
export const requireApiAuth = (req, res, next) => {
    if (!req.user) return next(createHttpError(401, 'Bạn cần đăng nhập'));
    res.set('Cache-Control', 'no-store');
    next();
};
