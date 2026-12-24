// Lỗi do người dùng nhập sai, kèm thông báo cho từng ô: { email: '...', password: '...' }
const createFormError = (fields) => {
    const error = new Error('Dữ liệu không hợp lệ');
    error.name = 'FormError';
    error.status = 422;
    error.fields = fields;
    return error;
};

export default createFormError;
