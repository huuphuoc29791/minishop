// Chuyển lỗi Mongoose thành object { tenTruong: 'thông báo' } để hiển thị trên form.
// Trả về null nếu KHÔNG phải lỗi do dữ liệu người dùng nhập.
const toFormErrors = (err) => {
    // 1. ValidationError: vi phạm luật trong Schema (required, min, validate...)
    if (err.name === 'ValidationError') {
        const errors = {};
        for (const [field, detail] of Object.entries(err.errors)) {
            errors[field] = detail.message;
        }
        return errors;
    }
    // 2. Duplicate Key (mã 11000): vi phạm unique index. Ở MiniShop chỉ slug là unique,
    //    mà slug được tạo từ tên → báo lỗi ở ô "name"
    if (err.code === 11000) {
        return {name: 'Tên này đã được sử dụng, vui lòng chọn tên khác'};
    }
    return null;
};

export default toFormErrors;
