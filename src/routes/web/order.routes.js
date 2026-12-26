import {Router} from 'express';
import * as orderController from '../../controllers/web/order.controller.js';
import {requireAuth, requireRole} from '../../middlewares/auth.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

router.use(requireAuth, requireRole('customer'));

router.get('/', orderController.index);
router.get('/checkout', orderController.checkout); // phải đứng TRƯỚC /:id
router.post('/', orderController.store);
router.get('/:id', validateId, orderController.show);
router.put('/:id/cancel', validateId, orderController.cancel);

export default router;
