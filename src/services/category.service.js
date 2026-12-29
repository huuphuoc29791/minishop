import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import createHttpError from '../utils/createHttpError.js';

// Danh sách kèm số sản phẩm. onlyActive: chỉ đếm sản phẩm đang bán
export const listCategories = ({onlyActive = false} = {}) =>
    Category.find()
        .sort({_id: 1})
        .populate({path: 'productCount', match: onlyActive ? {isActive: true} : {}});

// Danh mục cho menu: cần ở MỌI trang mà rất ít khi đổi → giữ trong bộ nhớ 1 phút
const MENU_TTL = 60 * 1000;
let menu = {items: [], expiresAt: 0};

export const getMenuCategories = async () => {
    if (Date.now() >= menu.expiresAt) {
        const list = await Category.find().sort({_id: 1}).select('name').lean();
        menu = {
            items: list.map(({_id, name}) => ({id: String(_id), name})),
            expiresAt: Date.now() + MENU_TTL,
        };
    }
    return menu.items;
};

// Admin vừa thêm, sửa, xóa danh mục → bỏ bản đang giữ, lần sau đọc lại
const clearMenu = () => {
    menu.expiresAt = 0;
};

export const getCategoryById = async (id) => {
    const category = await Category.findById(id);
    if (!category) throw createHttpError(404, 'Không tìm thấy danh mục');
    return category;
};

export const createCategory = async (data) => {
    const category = await Category.create(data);
    clearMenu();
    return category;
};

export const updateCategory = async (id, data) => {
    const category = await getCategoryById(id);
    category.set(data);
    await category.save();
    clearMenu();
    return category;
};

export const deleteCategory = async (id) => {
    const category = await getCategoryById(id);
    // Quy tắc nghiệp vụ: không xóa danh mục còn sản phẩm (kể cả sản phẩm đang ẩn)
    if (await Product.exists({category: category._id})) {
        throw createHttpError(409, 'Không thể xóa danh mục đang có sản phẩm');
    }
    await category.deleteOne();
    clearMenu();
};
