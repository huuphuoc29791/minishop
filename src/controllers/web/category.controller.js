import Product from '../../models/product.model.js';
import Category from '../../models/category.model.js';
import createHttpError from '../../utils/createHttpError.js';

// GET /categories
export const index = async (req, res) => {
    const categories = await Category.find().sort({_id: 1});
    const list = await Promise.all(
        categories.map(async (category) => ({
            category,
            productCount: await Product.countDocuments({category: category._id}),
        })),
    );
    res.render('storefront/categories/index', {title: 'Danh mục sản phẩm', list});
};

// GET /categories/:id
export const show = async (req, res, next) => {
    const category = await Category.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const products = await Product.find({category: category._id}).sort({createdAt: -1});
    res.render('storefront/categories/detail', {
        title: category.name,
        category,
        products,
    });
};
