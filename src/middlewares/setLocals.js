import Category from '../models/category.model.js';

// Gắn dữ liệu dùng chung cho MỌI view của request hiện tại
const setLocals = async (req, res, next) => {
    res.locals.currentPath = req.path; // để tô sáng menu đang chọn
    // _id tăng dần theo thời gian tạo → sắp xếp theo thứ tự đã thêm
    res.locals.categories = await Category.find().sort({_id: 1});
    next();
};

export default setLocals;
