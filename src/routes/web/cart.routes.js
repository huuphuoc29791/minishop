import {Router} from 'express';
import * as cartController from '../../controllers/web/cart.controller.js';
import {requireAuth, requireRole} from '../../middlewares/auth.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

// Theo bảng quyền ở buổi 10: chỉ Customer có giỏ hàng
router.use(requireAuth, requireRole('customer'));

router.get('/', cartController.show);
// :id là _id của SẢN PHẨM. validateId chỉ cho qua chuỗi ObjectId hợp lệ
router.post('/:id', validateId, cartController.add);
router.put('/:id', validateId, cartController.update);
router.delete('/:id', validateId, cartController.remove);

export default router;
