// Phân loại MỘT lỗi bất kỳ → { status, message } để báo cho người dùng.
// Dùng chung cho trang web (errorHandler) và API (apiErrorHandler)
const describeError = (err) => {
    if (err.code === 'EBADCSRFTOKEN') {
        return {
            status: 403,
            message: 'Phiên làm việc đã hết hạn. Hãy quay lại, tải lại trang và thử lần nữa',
        };
    }
    if (err.code === 11000) return {status: 409, message: 'Dữ liệu bị trùng'};
    if (err.name === 'CastError') {
        return {status: 400, message: `Giá trị không hợp lệ cho trường ${err.path}`};
    }
    if (err.name === 'ValidationError') {
        return {status: 422, message: 'Dữ liệu không hợp lệ'};
    }
    if (err.type === 'entity.parse.failed') {
        return {status: 400, message: 'Dữ liệu JSON không hợp lệ'};
    }
    if (err.type === 'entity.too.large') {
        return {status: 413, message: 'Dữ liệu gửi lên quá lớn'};
    }

    const status = err.status ?? 500;
    if (status >= 500) {
        console.error(err); // chi tiết chỉ nằm ở log của server
        return {status, message: 'Lỗi máy chủ, vui lòng thử lại sau'};
    }
    return {status, message: err.message};
};

export default describeError;
