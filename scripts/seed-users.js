// Nạp tài khoản mẫu (buổi 10). Chạy: npm run seed:users
// Xóa MỌI tài khoản hiện có rồi tạo lại; không đụng tới sản phẩm và danh mục.
import {connectDB, disconnectDB} from '../src/config/db.js';
import {NODE_ENV} from '../src/config/env.js';
import User from '../src/models/user.model.js';
import {hashPassword} from '../src/utils/password.js';
import {users} from './data/users.js';

const seedUsers = async () => {
    // Mật khẩu mẫu ai cũng biết → không bao giờ được chạy trên website thật
    if (NODE_ENV === 'production') {
        throw new Error('Không nạp tài khoản mẫu ở môi trường production');
    }
    await connectDB();
    await User.deleteMany({});

    for (const {password, ...data} of users) {
        await User.create({...data, passwordHash: await hashPassword(password)});
        console.log(`  ${data.email} / ${password}`);
    }
    console.log(`Đã tạo ${users.length} tài khoản`);
};

try {
    await seedUsers();
} catch (err) {
    console.error('Seed thất bại:', err.message);
    process.exitCode = 1;
} finally {
    await disconnectDB();
}
