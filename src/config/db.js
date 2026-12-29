import mongoose from 'mongoose';
import {LOG_LEVEL, MONGODB_URI} from './env.js';
import logger from './logger.js';

// Theo dõi trạng thái kết nối (hữu ích khi MongoDB bị tắt giữa chừng)
mongoose.connection.on('disconnected', () => logger.warn('MongoDB: đã ngắt kết nối'));
mongoose.connection.on('reconnected', () => logger.info('MongoDB: đã kết nối lại'));

// LOG_LEVEL=debug: in mọi truy vấn của Mongoose để tìm truy vấn thừa, N+1
if (LOG_LEVEL === 'debug') {
    mongoose.set('debug', (collection, method, ...args) => {
        logger.debug({filter: args[0]}, `Mongoose: ${collection}.${method}`);
    });
}

export const connectDB = async () => {
    await mongoose.connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 5000, // báo lỗi sau 5 giây nếu không tìm thấy server
        maxPoolSize: 10, // tối đa 10 kết nối mở sẵn, dùng chung cho mọi request
    });
    const {host, name} = mongoose.connection; // KHÔNG in MONGODB_URI: có mật khẩu
    logger.info(`Đã kết nối MongoDB: ${host}/${name}`);
};

export const disconnectDB = () => mongoose.disconnect();
