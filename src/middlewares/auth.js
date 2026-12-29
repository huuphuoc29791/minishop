import createHttpError from '../utils/createHttpError.js';
import flashRedirect from '../utils/flashRedirect.js';

// Authentication: bắt buộc đã đăng nhập
export const requireAuth = async (req, res, next) => {
    if (!req.user) {
        // Nhớ trang đang muốn vào. Chỉ nhớ GET: không thể "chuyển hướng" lại một POST
        if (req.method === 'GET') req.session.returnTo = req.originalUrl;
        return flashRedirect(req, res, '/login', 'Vui lòng đăng nhập để tiếp tục', 'warning');
    }
    // Không cho trình duyệt lưu trang riêng tư: đăng xuất rồi bấm Back sẽ không thấy lại
    res.set('Cache-Control', 'no-store');
    next();
};

// Chỉ dành cho khách chưa đăng nhập: trang Đăng ký, Đăng nhập
export const requireGuest = (req, res, next) => {
    if (req.user) return res.redirect(303, '/');
    next();
};

// Authorization theo vai trò (RBAC). Luôn đặt SAU requireAuth.
// requireRole('admin') trả về một middleware
export const requireRole = (...roles) => (req, res, next) => {
    if (!roles.includes(req.user.role)) {
        return next(createHttpError(403, 'Bạn không có quyền thực hiện thao tác này'));
    }
    next();
};

// Object-level Authorization: chỉ chủ tài khoản hoặc admin.
// Đặt SAU requireAuth và validateId (validateId gán req.id)
export const requireSelfOrAdmin = (req, res, next) => {
    if (req.id !== req.user.id && req.user.role !== 'admin') {
        return next(createHttpError(403, 'Bạn không có quyền xem hồ sơ này'));
    }
    next();
};
