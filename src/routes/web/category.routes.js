import {Router} from 'express';
import {products} from '../../data/products.js';
import {categories} from '../../data/categories.js';
import createHttpError from '../../utils/createHttpError.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

// GET /categories → danh sách danh mục kèm số sản phẩm
router.get('/', (req, res) => {
    const list = categories.map((category) => ({
        ...category,
        productCount: products.filter((p) => p.categoryId === category.id).length,
    }));
    res.render('storefront/categories/index', {title: 'Danh mục sản phẩm', list});
});

// GET /categories/:id → trang danh mục kèm sản phẩm
router.get('/:id', validateId, (req, res, next) => {
    const category = categories.find((c) => c.id === req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const items = products.filter((p) => p.categoryId === category.id);
    res.render('storefront/categories/detail', {title: category.name, category, products: items});
});

export default router;
