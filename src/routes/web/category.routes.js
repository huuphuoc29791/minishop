import {Router} from 'express';
import {products} from '../../data/products.js';
import {categories} from '../../data/categories.js';
import createHttpError from '../../utils/createHttpError.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

// GET /categories
router.get('/', (req, res) => {
    res.json(categories);
});

// GET /categories/:id
router.get('/:id', validateId, (req, res, next) => {
    const id = req.id;
    const category = categories.find((c) => c.id === id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const items = products.filter((p) => p.categoryId === id);
    res.json({...category, products: items});
});

export default router;
