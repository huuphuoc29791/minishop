import {Router} from 'express';
import {getCsrfToken} from '../../../middlewares/csrf.js';
import categoryRouter from './category.routes.js';
import productRouter from './product.routes.js';

const router = Router();

// Client không có form EJS nên lấy token qua endpoint này, rồi gửi lại trong
// header X-CSRF-Token. Chỉ dùng trong giai đoạn API còn dựa vào Session
router.get('/csrf-token', (req, res) => {
    res.set('Cache-Control', 'no-store').json({data: {csrfToken: getCsrfToken(req)}});
});

router.use('/products', productRouter);
router.use('/categories', categoryRouter);

export default router;
