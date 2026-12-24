import {Router} from 'express';
import {products} from '../../data/products.js';
import {categories} from '../../data/categories.js';
import createHttpError from '../../utils/createHttpError.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

// GET /products?categoryId=1 → trang danh sách sản phẩm
router.get('/', (req, res) => {
    const categoryId = Number(req.query.categoryId);
    const category = categories.find((c) => c.id === categoryId);
    const list = category ? products.filter((p) => p.categoryId === category.id) : products;

    res.render('storefront/products/index', {
        title: category ? category.name : 'Tất cả sản phẩm',
        products: list,
    });
});

// GET /products/:id → trang chi tiết sản phẩm
router.get('/:id', validateId, (req, res, next) => {
    const product = products.find((p) => p.id === req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    const category = categories.find((c) => c.id === product.categoryId);
    res.render('storefront/products/detail', {title: product.name, product, category});
});

export default router;
