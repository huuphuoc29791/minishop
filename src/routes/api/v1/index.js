import {Router} from 'express';
import {loadTokenUser} from '../../../middlewares/apiAuth.js';
import adminRouter from './admin.routes.js';
import authRouter from './auth.routes.js';
import categoryRouter from './category.routes.js';
import orderRouter from './order.routes.js';
import productRouter from './product.routes.js';

const router = Router();

// /auth đứng TRƯỚC loadTokenUser: client gửi kèm Access Token đã hết hạn
// thì vẫn phải làm mới và đăng xuất được
router.use('/auth', authRouter);

router.use(loadTokenUser); // → req.user cho mọi router bên dưới
router.use('/products', productRouter);
router.use('/categories', categoryRouter);
router.use('/orders', orderRouter);
router.use('/admin', adminRouter);

export default router;
