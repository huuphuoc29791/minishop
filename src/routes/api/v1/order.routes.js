import {Router} from 'express';
import * as orderController from '../../../controllers/api/order.controller.js';
import {requireApiAuth} from '../../../middlewares/apiAuth.js';
import {requireRole} from '../../../middlewares/auth.js';
import requireJson from '../../../middlewares/requireJson.js';

const router = Router();

router.use(requireApiAuth, requireRole('customer'));

router.post('/', requireJson, orderController.store);
router.get('/me', orderController.listMine);

export default router;
