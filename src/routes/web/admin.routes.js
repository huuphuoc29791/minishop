import {Router} from 'express';
import {products} from '../../data/products.js';
import slugify from '../../utils/slugify.js';
import createHttpError from '../../utils/createHttpError.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

router.use((req, res, next) => {
    console.log('→ Đang vào khu vực quản trị');
    next();
});

// GET /admin → trang tổng quan
router.get('/', (req, res) => {
    res.render('admin/index', {title: 'Quản trị', totalProducts: products.length});
});

// GET /admin/products → bảng quản lý sản phẩm
router.get('/products', (req, res) => {
    res.render('admin/products/index', {title: 'Quản lý sản phẩm', products});
});

// GET /admin/products/create → form thêm sản phẩm
router.get('/products/create', (req, res) => {
    res.render('admin/products/create', {title: 'Thêm sản phẩm', error: null, values: {}});
});

// POST /admin/products → nhận dữ liệu form
router.post('/products', (req, res) => {
    const {name, price, stock, categoryId, description} = req.body;

    // Kiểm tra tối thiểu; buổi 4 sẽ làm validation đầy đủ
    if (!name?.trim() || !price || !categoryId) {
        return res.status(400).render('admin/products/create', {
            title: 'Thêm sản phẩm',
            error: 'Vui lòng nhập tên, giá và chọn danh mục',
            values: req.body,
        });
    }

    products.push({
        id: Math.max(0, ...products.map((p) => p.id)) + 1,
        name: name.trim(),
        slug: slugify(name),
        price: Number(price),
        stock: Number(stock || 0),
        categoryId: Number(categoryId),
        isActive: true,
        description: description?.trim() ?? '',
    });

    res.redirect('/admin/products');
});

// GET /admin/products/:id/edit → form sửa, điền sẵn dữ liệu
// (Việc lưu thay đổi sẽ làm ở buổi 4)
router.get('/products/:id/edit', validateId, (req, res, next) => {
    const product = products.find((p) => p.id === req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.render('admin/products/edit', {title: 'Sửa sản phẩm', product});
});

export default router;
