// Error middleware: hiển thị trang lỗi bằng view errors/error.ejs
const errorHandler = (err, req, res, next) => {
    const status = err.status ?? 500;

    if (status >= 500) {
        console.error(err);
    }

    let message = err.message;
    if (status >= 500) {
        message = 'Lỗi máy chủ, vui lòng thử lại sau';
    } else if (err.type === 'entity.parse.failed') {
        message = 'Dữ liệu JSON không hợp lệ';
    }

    res.status(status).render('errors/error', {title: `Lỗi ${status}`, status, message});
};

export default errorHandler;
