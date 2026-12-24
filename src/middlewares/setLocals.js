import {categories} from '../data/categories.js';

// Gắn dữ liệu dùng chung cho MỌI view của request hiện tại
const setLocals = (req, res, next) => {
    res.locals.currentPath = req.path;   // để tô sáng menu đang chọn
    res.locals.categories = categories;  // để hiển thị menu danh mục
    next();
};

export default setLocals;
