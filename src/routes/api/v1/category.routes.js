import {Router} from 'express';
import * as categoryController from '../../../controllers/api/category.controller.js';
import {requireApiAuth} from '../../../middlewares/apiAuth.js';
import {requireRole} from '../../../middlewares/auth.js';
import {csrfProtection} from '../../../middlewares/csrf.js';
import requireJson from '../../../middlewares/requireJson.js';
import validateId from '../../../middlewares/validateId.js';

const router = Router();

router.get('/', categoryController.index);
router.get('/:id', validateId, categoryController.show);

router.use(requireApiAuth, requireRole('admin'), csrfProtection);

router.post('/', requireJson, categoryController.store);
router.patch('/:id', validateId, requireJson, categoryController.update);
router.delete('/:id', validateId, categoryController.destroy);

export default router;
