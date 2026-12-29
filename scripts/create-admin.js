// Tạo tài khoản Admin đầu tiên cho website thật. Chạy: npm run atlas:admin
// Đọc ADMIN_EMAIL, ADMIN_PASSWORD từ biến môi trường, không viết mật khẩu trong code
import {connectDB, disconnectDB} from '../src/config/db.js';
import User from '../src/models/user.model.js';
import * as authService from '../src/services/auth.service.js';

const createAdmin = async () => {
    const {ADMIN_EMAIL: email = '', ADMIN_PASSWORD: password = ''} = process.env;
    if (password.length < 12) throw new Error('ADMIN_PASSWORD phải có ít nhất 12 ký tự');
    await connectDB();
    await User.init(); // chờ tạo xong unique index của email

    // register kiểm tra dữ liệu, băm mật khẩu và luôn tạo customer → nâng quyền sau
    const user = await authService.register({
        name: 'Quản trị viên', email, password, confirmPassword: password,
    });
    user.role = 'admin';
    await user.save();
    console.log(`Đã tạo Admin ${user.email}`);
};

try {
    await createAdmin();
} catch (err) {
    console.error('Thất bại:', err.message, err.fields ?? '');
    process.exitCode = 1;
} finally {
    await disconnectDB();
}
