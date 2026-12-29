import {randomUUID} from 'node:crypto';
import {pinoHttp} from 'pino-http';
import logger from '../config/logger.js';

// Ghi MỘT dòng log khi request kết thúc, đồng thời tạo req.id và req.log
const requestLogger = pinoHttp({
    logger,
    // Mã của request: gửi về cho client và có mặt trong mọi dòng log của request này
    genReqId: (req, res) => {
        const id = randomUUID();
        res.setHeader('X-Request-Id', id);
        return id;
    },
    // Chỉ ghi những gì cần. Không ghi header: trong đó có cookie và Access Token
    wrapSerializers: false, // hàm bên dưới nhận thẳng req, res của Express
    serializers: {
        req: ({id, method, originalUrl, ip}) => ({id, method, url: originalUrl, ip}),
        res: ({statusCode}) => ({statusCode}),
    },
    customProps: (req) => (req.user ? {userId: req.user.id} : undefined),
    customLogLevel: (req, res, err) => {
        if (err || res.statusCode >= 500) return 'error'; // lỗi của ta, phải sửa
        return res.statusCode >= 400 ? 'warn' : 'info'; // 4xx: lỗi từ phía client
    },
    customSuccessMessage: (req, res, time) =>
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${time}ms`,
    customErrorMessage: (req, res) =>
        `${req.method} ${req.originalUrl} ${res.statusCode}`,
    // Nền tảng gọi /health vài giây một lần, ghi lại chỉ làm loãng log
    autoLogging: {ignore: (req) => req.url.startsWith('/health')},
});

export default requestLogger;
