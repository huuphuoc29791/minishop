// Error middleware: hiển thị trang lỗi bằng view errors/error.ejs
const errorHandler = (err, req, res, next) => {
    let status = err.status ?? 500;
    let message = err.message;

    // Lỗi của Mongoose/MongoDB lọt tới đây (không được controller xử lý)
    if (err.name === 'CastError') {
        status = 400;
        message = `Giá trị không hợp lệ cho trường ${err.path}`;
    } else if (err.name === 'ValidationError') {
        status = 422;
        message = 'Dữ liệu không hợp lệ';
    } else if (err.code === 11000) {
        status = 409;
        message = 'Dữ liệu bị trùng';
    } else if (err.type === 'entity.parse.failed') {
        message = 'Dữ liệu JSON không hợp lệ';
    }

    if (status >= 500) {
        console.error(err);
        message = 'Lỗi máy chủ, vui lòng thử lại sau';
    }

    // Lỗi có thể xảy ra TRƯỚC khi các middleware gán biến cho header.ejs
    // (JSON sai, mất kết nối database) → gán giá trị mặc định để trang lỗi vẫn hiện
    res.locals.currentPath ??= req.path;
    res.locals.categories ??= [];
    res.locals.currentUser ??= null;
    res.locals.flash ??= null;

    res.status(status).render('errors/error', {title: `Lỗi ${status}`, status, message});
};

export default errorHandler;
