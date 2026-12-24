import ProductModel from '../../models/product.model.js';
import CategoryModel from '../../models/category.model.js';
import createHttpError from '../../utils/createHttpError.js';

// GET /products?categoryId=1
export const index = async (req, res) => {
    const category = await CategoryModel.findById(Number(req.query.categoryId));
    const products = await ProductModel.findAll({categoryId: category?.id});
    res.render('storefront/products/index', {
        title: category ? category.name : 'Tất cả sản phẩm',
        products,
    });
};

// GET /products/:id
export const show = async (req, res, next) => {
    const product = await ProductModel.findById(req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    const category = await CategoryModel.findById(product.categoryId);
    res.render('storefront/products/detail', {title: product.name, product, category});
};
