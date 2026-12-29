import mongoose from 'mongoose';
import {Router} from 'express';

const router = Router();

// Liveness: tiến trình còn sống và còn trả lời được không? KHÔNG hỏi database:
// MongoDB gián đoạn thì khởi động lại Node.js cũng không giúp được gì
router.get('/live', (req, res) => {
    res.json({status: 'ok'});
});

// Readiness: đã phục vụ được người dùng chưa? Phải nói chuyện được với MongoDB
router.get('/ready', async (req, res) => {
    try {
        // Mất kết nối thì Mongoose xếp hàng chờ, nên kiểm tra trạng thái trước
        if (mongoose.connection.readyState !== 1) throw new Error('Chưa kết nối MongoDB');
        await mongoose.connection.db.command({ping: 1}, {timeoutMS: 2000});
        res.json({status: 'ok', database: 'ok'});
    } catch (err) {
        req.log.error(err, 'Readiness thất bại');
        res.status(503).json({status: 'error', database: 'error'});
    }
});

export default router;
