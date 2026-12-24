import ProductModel from '../../models/product.model.js';
import CategoryModel from '../../models/category.model.js';

// GET /admin
export const dashboard = async (req, res) => {
    const [products, categories] = await Promise.all([ProductModel.findAll(), CategoryModel.findAll()]);
    res.render('admin/index', {
        title: 'Quản trị',
        totalProducts: products.length,
        totalCategories: categories.length,
    });
};
