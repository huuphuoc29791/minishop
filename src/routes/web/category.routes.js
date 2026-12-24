import {Router} from 'express';
import * as categoryController from '../../controllers/web/category.controller.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

router.get('/', categoryController.index);
router.get('/:id', validateId, categoryController.show);

export default router;
