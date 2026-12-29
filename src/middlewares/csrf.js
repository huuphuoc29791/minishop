import {csrfSync} from 'csrf-sync';
import {removeImages, toImagePath} from '../utils/productImages.js';

const {generateToken, csrfSynchronisedProtection} = csrfSync({
    size: 32, // số byte ngẫu nhiên
    // Form gửi token trong ô ẩn, API gửi trong header
    getTokenFromRequest: (req) => req.body?._csrf ?? req.get('x-csrf-token'),
});

export const getCsrfToken = (req) => generateToken(req);

// Cho view một HÀM lấy token: <%= csrfToken() %>. Token chỉ được tạo và lưu vào
// session khi trang thật sự có form, nên khách chỉ xem hàng vẫn không có session
export const loadCsrfToken = (req, res, next) => {
    res.locals.csrfToken = () => getCsrfToken(req);
    next();
};

// Chặn POST, PUT, PATCH, DELETE không có token đúng. GET được đi qua
export const csrfProtection = (req, res, next) => {
    csrfSynchronisedProtection(req, res, async (err) => {
        // Form có upload: file đã nằm trên đĩa trước khi kiểm tra token → dọn đi
        if (err && req.files) await removeImages(req.files.map(toImagePath));
        next(err);
    });
};
