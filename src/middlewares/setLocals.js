import {getMenuCategories} from '../services/category.service.js';

// Gắn dữ liệu dùng chung cho MỌI view của request hiện tại
const setLocals = async (req, res, next) => {
    res.locals.currentPath = req.path; // để tô sáng menu đang chọn
    res.locals.categories = await getMenuCategories();
    // Tổng số lượng trong giỏ, hiện cạnh chữ "Giỏ hàng" trên header
    res.locals.cartCount = (req.session.cart ?? [])
        .reduce((sum, line) => sum + line.quantity, 0);
    next();
};

export default setLocals;
