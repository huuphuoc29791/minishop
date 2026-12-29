import app from './src/app.js';
import {connectDB, disconnectDB} from './src/config/db.js';
import {NODE_ENV, PORT} from './src/config/env.js';
import logger from './src/config/logger.js';

// Lỗi không ai bắt: trạng thái ứng dụng không còn đáng tin → ghi log rồi thoát.
// Nền tảng triển khai sẽ khởi động lại một tiến trình mới
process.on('uncaughtException', (err) => { // gồm cả Promise bị reject mà không catch
    logger.fatal(err, 'Lỗi không được xử lý');
    process.exit(1);
});

// Kết nối database TRƯỚC, chỉ mở cổng khi kết nối thành công
await connectDB();

const server = app.listen(PORT, (err) => {
    if (err) throw err; // ví dụ cổng đang bị chương trình khác dùng
    logger.info(`MiniShop chạy tại http://localhost:${PORT} (${NODE_ENV})`);
});

// Graceful Shutdown: làm nốt việc đang dở rồi mới tắt
let isShuttingDown = false;
const shutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    logger.info(`Nhận ${signal}, đang tắt server...`);

    // Quá 10 giây chưa xong thì tắt luôn. unref: bộ đếm này không giữ tiến trình sống
    setTimeout(() => {
        logger.error('Tắt quá lâu, buộc dừng');
        process.exit(1);
    }, 10_000).unref();

    // Ngừng nhận kết nối mới, chờ các request đang xử lý trả lời xong
    server.close(async () => {
        await disconnectDB();
        logger.info('Đã tắt an toàn');
        process.exit(0);
    });
};
process.on('SIGTERM', shutdown); // nền tảng triển khai yêu cầu dừng
process.on('SIGINT', shutdown); // bấm Ctrl + C
