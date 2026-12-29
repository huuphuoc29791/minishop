// Tạo một Error có kèm HTTP status code để chuyển cho error middleware.
// apiCode: mã lỗi riêng cho API, khi mã mặc định của status chưa đủ rõ
const createHttpError = (status, message, apiCode) => {
    const error = new Error(message);
    error.status = status;
    error.apiCode = apiCode;
    return error;
};

export default createHttpError;
