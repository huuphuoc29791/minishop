import Category from '../models/category.model.js';
import Product from '../models/product.model.js';
import createHttpError from '../utils/createHttpError.js';

// Danh sách kèm số sản phẩm. onlyActive: chỉ đếm sản phẩm đang bán
export const listCategories = ({onlyActive = false} = {}) =>
    Category.find()
        .sort({_id: 1})
        .populate({path: 'productCount', match: onlyActive ? {isActive: true} : {}});

export const getCategoryById = async (id) => {
    const category = await Category.findById(id);
    if (!category) throw createHttpError(404, 'Không tìm thấy danh mục');
    return category;
};

export const createCategory = (data) => Category.create(data);

export const updateCategory = async (id, data) => {
    const category = await getCategoryById(id);
    category.set(data);
    return category.save();
};

export const deleteCategory = async (id) => {
    const category = await getCategoryById(id);
    // Quy tắc nghiệp vụ: không xóa danh mục còn sản phẩm (kể cả sản phẩm đang ẩn)
    if (await Product.exists({category: category._id})) {
        throw createHttpError(409, 'Không thể xóa danh mục đang có sản phẩm');
    }
    await category.deleteOne();
};
