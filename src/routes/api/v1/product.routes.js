import {Router} from 'express';
import * as productController from '../../../controllers/api/product.controller.js';
import {requireApiAuth} from '../../../middlewares/apiAuth.js';
import {requireRole} from '../../../middlewares/auth.js';
import {csrfProtection} from '../../../middlewares/csrf.js';
import requireJson from '../../../middlewares/requireJson.js';
import validateId from '../../../middlewares/validateId.js';

const router = Router();

// Ai cũng đọc được
router.get('/', productController.index);
router.get('/:id', validateId, productController.show);

// Từ dòng này trở xuống: chỉ Admin, và phải có CSRF Token
router.use(requireApiAuth, requireRole('admin'), csrfProtection);

router.post('/', requireJson, productController.store);
router.put('/:id', validateId, requireJson, productController.replace);
router.patch('/:id', validateId, requireJson, productController.update);
router.delete('/:id', validateId, productController.destroy);

export default router;
