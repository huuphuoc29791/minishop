import CategoryModel from '../models/category.model.js';

// Gắn dữ liệu dùng chung cho MỌI view của request hiện tại
const setLocals = async (req, res, next) => {
    res.locals.currentPath = req.path;                    // để tô sáng menu đang chọn
    res.locals.categories = await CategoryModel.findAll(); // để hiển thị menu danh mục
    next();
};

export default setLocals;
