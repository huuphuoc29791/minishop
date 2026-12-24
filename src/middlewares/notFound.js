import createHttpError from '../utils/createHttpError.js';

// Chạy khi không có route nào khớp → chuyển lỗi 404 cho errorHandler
const notFound = (req, res, next) => {
    next(createHttpError(404, `Không tìm thấy trang: ${req.method} ${req.originalUrl}`));
};

export default notFound;
