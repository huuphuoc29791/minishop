import createHttpError from '../utils/createHttpError.js';

// API không chuyển hướng tới /login như trang web, mà trả 401 để client tự xử lý
export const requireApiAuth = (req, res, next) => {
    if (!req.user) return next(createHttpError(401, 'Bạn cần đăng nhập'));
    res.set('Cache-Control', 'no-store');
    next();
};
