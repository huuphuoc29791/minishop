import {Router} from 'express';
import {products} from '../../data/products.js';
import {categories} from '../../data/categories.js';
import createHttpError from '../../utils/createHttpError.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

// GET /products?categoryId=1
router.get('/', (req, res) => {
    const {categoryId} = req.query;
    if (categoryId === undefined) {
        return res.json(products);
    }
    res.json(products.filter((p) => p.categoryId === Number(categoryId)));
});

// GET /products/:id
router.get('/:id', validateId, (req, res, next) => {
    const id = req.id;
    const product = products.find((p) => p.id === id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    const category = categories.find((c) => c.id === product.categoryId);
    res.json({...product, category});
});

export default router;
