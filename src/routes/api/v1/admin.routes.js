import {Router} from 'express';
import * as orderController from '../../../controllers/api/admin-order.controller.js';
import {requireApiAuth} from '../../../middlewares/apiAuth.js';
import {requireRole} from '../../../middlewares/auth.js';
import requireJson from '../../../middlewares/requireJson.js';
import validateId from '../../../middlewares/validateId.js';

const router = Router();

router.use(requireApiAuth, requireRole('admin'));

router.get('/orders', orderController.index);
router.patch(
    '/orders/:id/status',
    validateId, requireJson, orderController.updateStatus,
);

export default router;
