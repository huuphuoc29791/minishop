import {isObjectIdOrHexString} from 'mongoose';
import Product from '../../models/product.model.js';
import Category from '../../models/category.model.js';
import createHttpError from '../../utils/createHttpError.js';

// GET /products?categoryId=...
export const index = async (req, res) => {
    const {categoryId} = req.query;
    // Chỉ tìm danh mục khi categoryId đúng định dạng ObjectId (tránh CastError)
    const category = isObjectIdOrHexString(categoryId)
        ? await Category.findById(categoryId)
        : null;
    const filter = category ? {category: category._id} : {};
    const products = await Product.find(filter).sort({createdAt: -1});
    res.render('storefront/products/index', {
        title: category ? category.name : 'Tất cả sản phẩm',
        products,
    });
};

// GET /products/:id
export const show = async (req, res, next) => {
    // populate: thay ObjectId trong product.category bằng document danh mục
    const product = await Product.findById(req.id).populate('category', 'name');
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.render('storefront/products/detail', {title: product.name, product});
};
