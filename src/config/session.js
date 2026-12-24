import session from 'express-session';
import MongoStore from 'connect-mongo';
import mongoose from 'mongoose';
import {NODE_ENV, SESSION_SECRET} from './env.js';

export const SESSION_COOKIE = 'minishop.sid';
const ONE_DAY = 24 * 60 * 60 * 1000; // mili giây

// Dùng lại kết nối của Mongoose. File này được import TRƯỚC khi server.js gọi
// connectDB(), nên phải chờ sự kiện 'connected' rồi mới lấy được client
const clientPromise = new Promise((resolve) => {
    mongoose.connection.once('connected', () => {
        resolve(mongoose.connection.getClient());
    });
});

const sessionMiddleware = session({
    name: SESSION_COOKIE, // không dùng tên mặc định connect.sid
    secret: SESSION_SECRET, // ký cookie để phát hiện cookie bị sửa
    resave: false, // session không đổi thì không ghi lại vào database
    saveUninitialized: false, // khách chỉ xem trang → không tạo session
    store: MongoStore.create({clientPromise}), // collection "sessions"
    cookie: {
        httpOnly: true, // JavaScript trong trang không đọc được cookie
        sameSite: 'lax', // không gửi cookie theo request POST từ website khác
        secure: NODE_ENV === 'production', // production: chỉ gửi qua HTTPS
        maxAge: ONE_DAY,
    },
});

export default sessionMiddleware;
