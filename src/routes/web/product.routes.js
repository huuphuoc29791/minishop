import {Router} from 'express';
import * as productController from '../../controllers/web/product.controller.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

router.get('/', productController.index);
router.get('/:id', validateId, productController.show);

export default router;
