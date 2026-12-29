import describeError from '../utils/describeError.js';

// Error middleware của TRANG WEB: hiển thị lỗi bằng view errors/error.ejs
const errorHandler = (err, req, res, next) => {
    const {status, message} = describeError(err);
    if (status >= 500) res.err = err; // requestLogger ghi kèm stack trace vào dòng log

    // Lỗi có thể xảy ra TRƯỚC khi các middleware gán biến cho header.ejs
    // (JSON sai, mất kết nối database) → gán giá trị mặc định để trang lỗi vẫn hiện
    res.locals.currentPath ??= req.path;
    res.locals.categories ??= [];
    res.locals.currentUser ??= null;
    res.locals.flash ??= null;
    res.locals.cartCount ??= 0;
    res.locals.csrfToken ??= () => '';

    // Không dùng req.id: ở route có :id, validateId đã ghi đè bằng id trên URL
    const requestId = status >= 500 ? res.get('X-Request-Id') : null;
    res.status(status).render('errors/error', {
        title: `Lỗi ${status}`, status, message, requestId,
    });
};

export default errorHandler;
