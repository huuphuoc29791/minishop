// Error middleware: luôn có ĐỦ 4 tham số (err, req, res, next)
const errorHandler = (err, req, res, next) => {
    const status = err.status ?? 500;

    // Lỗi phía server: ghi chi tiết ra console, không gửi cho người dùng
    if (status >= 500) {
        console.error(err);
    }

    let message = err.message;
    if (status >= 500) {
        message = 'Lỗi máy chủ, vui lòng thử lại sau';
    } else if (err.type === 'entity.parse.failed') {
        message = 'Dữ liệu JSON không hợp lệ'; // lỗi do express.json() phát hiện
    }

    res.status(status).json({status, message});
};

export default errorHandler;
