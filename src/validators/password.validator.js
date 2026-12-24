const MIN_LENGTH = 8;
const MAX_BYTES = 72; // bcrypt chỉ đọc 72 byte đầu, phần sau bị bỏ qua

// Schema chỉ biết passwordHash, nên mật khẩu gốc phải kiểm tra ở đây.
// Trả về { password, confirmPassword } chứa thông báo lỗi; {} nếu hợp lệ
export const validateNewPassword = (password, confirmPassword) => {
    const errors = {};
    if (password.length < MIN_LENGTH) {
        errors.password = `Mật khẩu phải có ít nhất ${MIN_LENGTH} ký tự`;
    } else if (Buffer.byteLength(password) > MAX_BYTES) {
        errors.password = 'Mật khẩu quá dài';
    }
    if (password !== confirmPassword) {
        errors.confirmPassword = 'Mật khẩu nhập lại không khớp';
    }
    return errors;
};
