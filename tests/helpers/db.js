import mongoose from 'mongoose';
import {connectDB, disconnectDB} from '../../src/config/db.js';
import {MONGODB_URI} from '../../src/config/env.js';

// Chốt an toàn: quên .env.test thì dừng ngay, không xóa nhầm database đang dùng
if (!new URL(MONGODB_URI).pathname.endsWith('_test')) {
    throw new Error('Tên database để test phải kết thúc bằng _test');
}

// Gọi trong before(): kết nối và chờ tạo xong unique index
export const startDB = async () => {
    await connectDB();
    await Promise.all(Object.values(mongoose.models).map((Model) => Model.init()));
};

// Gọi trong beforeEach(): mỗi test bắt đầu với database trống
export const clearDB = () =>
    Promise.all(Object.values(mongoose.models).map((Model) => Model.deleteMany({})));

// Gọi trong after(): không ngắt kết nối thì chương trình test không kết thúc
export const stopDB = disconnectDB;
