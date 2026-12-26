import {Router} from 'express';
import * as adminController from '../../controllers/web/admin.controller.js';
import * as productController from '../../controllers/web/admin-product.controller.js';
import * as categoryController from '../../controllers/web/admin-category.controller.js';
import * as orderController from '../../controllers/web/admin-order.controller.js';
import * as userController from '../../controllers/web/admin-user.controller.js';
import {requireAuth, requireRole} from '../../middlewares/auth.js';
import {csrfProtection} from '../../middlewares/csrf.js';
import validateId from '../../middlewares/validateId.js';
import uploadProductImages from '../../middlewares/uploadProductImages.js';

const router = Router();

// Khóa TOÀN BỘ khu vực quản trị bằng một dòng, đặt trước mọi route.
// Upload cũng nằm sau dòng này: chưa đăng nhập thì không ghi được file nào
router.use(requireAuth, requireRole('admin'));

// Hai route có upload: Multer phải đọc form TRƯỚC thì mới có token trong req.body.
// validateId đứng trước upload: id sai thì không ghi file nào xuống đĩa
router.post('/products', uploadProductImages, csrfProtection, productController.store);
router.put(
    '/products/:id',
    validateId, uploadProductImages, csrfProtection, productController.update,
);

// Mọi route còn lại của khu vực quản trị
router.use(csrfProtection);

router.get('/', adminController.dashboard);

// CRUD sản phẩm
router.get('/products', productController.index);
router.get('/products/create', productController.create);
router.get('/products/:id/edit', validateId, productController.edit);
router.delete('/products/:id', validateId, productController.destroy);

// CRUD danh mục
router.get('/categories', categoryController.index);
router.get('/categories/create', categoryController.create);
router.post('/categories', categoryController.store);
router.get('/categories/:id/edit', validateId, categoryController.edit);
router.put('/categories/:id', validateId, categoryController.update);
router.delete('/categories/:id', validateId, categoryController.destroy);

// Quản lý người dùng
router.get('/users', userController.index);
router.put('/users/:id/status', validateId, userController.updateStatus);

// Quản lý đơn hàng
router.get('/orders', orderController.index);
router.get('/orders/:id', validateId, orderController.show);
router.put('/orders/:id/status', validateId, orderController.updateStatus);

export default router;
