import {Router} from 'express';
import * as adminController from '../../controllers/web/admin.controller.js';
import * as productController from '../../controllers/web/admin-product.controller.js';
import * as categoryController from '../../controllers/web/admin-category.controller.js';
import validateId from '../../middlewares/validateId.js';
import uploadProductImages from '../../middlewares/uploadProductImages.js';

const router = Router();

// Router-level middleware (buổi 10 sẽ kiểm tra đăng nhập Admin tại đây)
router.use((req, res, next) => {
    console.log('→ Đang vào khu vực quản trị');
    next();
});

router.get('/', adminController.dashboard);

// CRUD sản phẩm
router.get('/products', productController.index);
router.get('/products/create', productController.create);
router.post('/products', uploadProductImages, productController.store);
router.get('/products/:id/edit', validateId, productController.edit);
// validateId đứng TRƯỚC upload: id sai thì không ghi file nào xuống đĩa
router.put('/products/:id', validateId, uploadProductImages, productController.update);
router.delete('/products/:id', validateId, productController.destroy);

// CRUD danh mục
router.get('/categories', categoryController.index);
router.get('/categories/create', categoryController.create);
router.post('/categories', categoryController.store);
router.get('/categories/:id/edit', validateId, categoryController.edit);
router.put('/categories/:id', validateId, categoryController.update);
router.delete('/categories/:id', validateId, categoryController.destroy);

export default router;
