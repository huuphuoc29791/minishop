// Chuyển lỗi thành object { tenTruong: 'thông báo' } để hiển thị trên form.
// Trả về null nếu KHÔNG phải lỗi do dữ liệu người dùng nhập.
const toFormErrors = (err) => {
    // 1. Lỗi do Service tự tạo bằng createFormError
    if (err.name === 'FormError') return err.fields;

    // 2. ValidationError: vi phạm luật trong Schema (required, min, validate...)
    if (err.name === 'ValidationError') {
        const errors = {};
        for (const [field, detail] of Object.entries(err.errors)) {
            errors[field] = detail.message;
        }
        return errors;
    }

    // 3. Duplicate Key (mã 11000): vi phạm unique index. keyPattern cho biết index nào.
    //    Sản phẩm, danh mục: trùng slug, mà slug tạo từ tên → báo lỗi ở ô "name"
    if (err.code === 11000) {
        return err.keyPattern?.email
            ? {email: 'Email này đã được đăng ký'}
            : {name: 'Tên này đã được sử dụng, vui lòng chọn tên khác'};
    }
    return null;
};

export default toFormErrors;
