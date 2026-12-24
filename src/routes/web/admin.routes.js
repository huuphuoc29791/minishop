import {Router} from 'express';
import {products} from '../../data/products.js';
import {categories} from '../../data/categories.js';
import createHttpError from '../../utils/createHttpError.js';
import slugify from '../../utils/slugify.js';

const router = Router();

// Router-level middleware: chỉ chạy cho các request bắt đầu bằng /admin
router.use((req, res, next) => {
    console.log('→ Đang vào khu vực quản trị');
    next();
});

// GET /admin
router.get('/', (req, res) => {
    res.send('<h1>Trang quản trị MiniShop</h1><a href="/admin/products">Quản lý sản phẩm</a>');
});

// GET /admin/products
router.get('/products', (req, res) => {
    res.json(products);
});

// POST /admin/products → thêm sản phẩm từ request body
router.post('/products', (req, res, next) => {
    const {name, price, stock, categoryId, description} = req.body ?? {};

    if (!name || !price) {
        return next(createHttpError(400, 'Tên và giá sản phẩm là bắt buộc'));
    }
    if (!categories.some((c) => c.id === Number(categoryId))) {
        return next(createHttpError(400, 'Danh mục không tồn tại'));
    }

    const product = {
        id: Math.max(0, ...products.map((p) => p.id)) + 1,
        name: String(name).trim(),
        slug: slugify(String(name)),
        price: Number(price),
        stock: Number(stock ?? 0),
        categoryId: Number(categoryId),
        isActive: true,
        description: description ?? '',
    };
    products.push(product);
    res.status(201).json(product);
});

export default router;
