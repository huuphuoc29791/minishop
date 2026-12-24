import ProductModel from '../../models/product.model.js';
import CategoryModel from '../../models/category.model.js';
import createHttpError from '../../utils/createHttpError.js';

// GET /categories
export const index = async (req, res) => {
    const categories = await CategoryModel.findAll();
    const list = await Promise.all(
        categories.map(async (category) => ({
            ...category,
            productCount: await ProductModel.countByCategory(category.id),
        })),
    );
    res.render('storefront/categories/index', {title: 'Danh mục sản phẩm', list});
};

// GET /categories/:id
export const show = async (req, res, next) => {
    const category = await CategoryModel.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const products = await ProductModel.findAll({categoryId: category.id});
    res.render('storefront/categories/detail', {title: category.name, category, products});
};
