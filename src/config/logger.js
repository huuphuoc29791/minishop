import pino from 'pino';
import {LOG_LEVEL, NODE_ENV} from './env.js';

const logger = pino({
    level: NODE_ENV === 'test' ? 'silent' : LOG_LEVEL, // chạy test thì không in log
    base: undefined, // bỏ pid, hostname cho gọn
    timestamp: pino.stdTimeFunctions.isoTime, // "2026-12-29T07:00:00.000Z"
    // Chốt an toàn: ai đó lỡ ghi cả object thì các trường này vẫn bị che
    redact: ['password', 'passwordHash', 'accessToken', 'refreshToken',
        '*.password', '*.passwordHash', '*.accessToken', '*.refreshToken'],
    // Lỗi của MongoDB kèm cả object rất dài, chỉ giữ phần cần để tìm nguyên nhân
    serializers: {
        err: ({name, code, message, stack}) => ({name, code, message, stack}),
    },
    // Development: in dạng dễ đọc, có màu. Production: mỗi dòng một JSON
    transport: NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {translateTime: 'SYS:HH:MM:ss', ignore: 'req,res,responseTime,userId'},
        }
        : undefined,
});

export default logger;
