import mongoose from 'mongoose';
import {MONGODB_URI} from './env.js';

// Theo dõi trạng thái kết nối (hữu ích khi MongoDB bị tắt giữa chừng)
mongoose.connection.on('disconnected', () => console.warn('MongoDB: đã ngắt kết nối'));
mongoose.connection.on('reconnected', () => console.log('MongoDB: đã kết nối lại'));

export const connectDB = async () => {
    // Báo lỗi sau 5 giây nếu không tìm thấy server (mặc định 30 giây)
    await mongoose.connect(MONGODB_URI, {serverSelectionTimeoutMS: 5000});
    const {host, port, name} = mongoose.connection;
    console.log(`Đã kết nối MongoDB: ${host}:${port}/${name}`);
};

export const disconnectDB = () => mongoose.disconnect();
