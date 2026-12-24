import Product from '../../models/product.model.js';
import Category from '../../models/category.model.js';

// GET /admin
export const dashboard = async (req, res) => {
    // countDocuments đếm ngay trong MongoDB, không tải toàn bộ document về
    const [totalProducts, totalCategories] = await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
    ]);
    res.render('admin/index', {title: 'Quản trị', totalProducts, totalCategories});
};
