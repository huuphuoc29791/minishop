import Product from '../../models/product.model.js';
import Category from '../../models/category.model.js';
import User from '../../models/user.model.js';
import {getOrderStats} from '../../services/order.service.js';
import {getSalesReport} from '../../services/report.service.js';

// GET /admin
export const dashboard = async (req, res) => {
    // countDocuments đếm ngay trong MongoDB, không tải toàn bộ document về
    const [
        totalProducts, totalCategories, totalUsers, orderStats, report,
    ] = await Promise.all([
        Product.countDocuments(),
        Category.countDocuments(),
        User.countDocuments(),
        getOrderStats(),
        getSalesReport(),
    ]);
    res.render('admin/index', {
        title: 'Quản trị', totalProducts, totalCategories, totalUsers, orderStats, report,
    });
};
