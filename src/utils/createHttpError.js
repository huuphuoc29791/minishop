// Tạo một Error có kèm HTTP status code để chuyển cho error middleware
const createHttpError = (status, message) => {
    const error = new Error(message);
    error.status = status;
    return error;
};

export default createHttpError;
