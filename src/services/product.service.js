import Product from '../models/product.model.js';
import createHttpError from '../utils/createHttpError.js';
import {SORT_OPTIONS, buildProductFilter} from '../utils/productQuery.js';
import {toImagePath, removeImages} from '../utils/productImages.js';

// Service KHÔNG biết req, res: nhận dữ liệu thường, trả dữ liệu hoặc ném lỗi.

// Danh sách có tìm kiếm, lọc, sắp xếp, phân trang
export const listProducts = async (filters, pageSize) => {
    const filter = buildProductFilter(filters);
    const total = await Product.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(filters.page, totalPages);

    const products = await Product.find(filter)
        .sort(SORT_OPTIONS[filters.sort].sort)
        .skip((page - 1) * pageSize)
        .limit(pageSize)
        .populate('category', 'name')
        .lean(); // chỉ để hiển thị → object thường, nhẹ hơn Document

    return {products, pagination: {page, pageSize, total, totalPages}};
};

// Sản phẩm nổi bật ở trang chủ: đang bán, còn hàng, mới nhất
export const getFeaturedProducts = (limit = 3) =>
    Product.find({isActive: true, stock: {$gt: 0}})
        .sort(SORT_OPTIONS.newest.sort)
        .limit(limit)
        .lean();

// Chi tiết cho khách hàng: sản phẩm bị ẩn coi như không tồn tại
export const getActiveProduct = async (id) => {
    const product = await Product.findOne({_id: id, isActive: true})
        .populate('category', 'name');
    if (!product) throw createHttpError(404, 'Không tìm thấy sản phẩm');
    return product;
};

// Tạo sản phẩm kèm ảnh. files: mảng file của Multer
export const createProduct = async (data, files = []) => {
    const images = files.map(toImagePath);
    try {
        return await Product.create({...data, images});
    } catch (err) {
        await removeImages(images); // không lưu được sản phẩm → xóa ảnh vừa tải lên
        throw err;
    }
};

// Dùng cho trang quản trị: lấy cả sản phẩm đang ẩn
export const getProductById = async (id) => {
    const product = await Product.findById(id);
    if (!product) throw createHttpError(404, 'Không tìm thấy sản phẩm');
    return product;
};

// Cập nhật sản phẩm. Có ảnh mới → thay TOÀN BỘ ảnh cũ; không có → giữ nguyên
export const updateProduct = async (id, data, files = []) => {
    const newImages = files.map(toImagePath);
    let oldImages = [];
    try {
        const product = await getProductById(id);
        product.set(data);
        if (newImages.length > 0) {
            oldImages = [...product.images];
            product.images = newImages;
        }
        await product.save();
    } catch (err) {
        await removeImages(newImages); // lưu thất bại → bỏ ảnh mới, ảnh cũ còn nguyên
        throw err;
    }
    await removeImages(oldImages); // CHỈ xóa ảnh cũ sau khi đã lưu thành công
};

// Xóa sản phẩm trước, xóa file ảnh sau
export const deleteProduct = async (id) => {
    const product = await Product.findByIdAndDelete(id);
    if (!product) throw createHttpError(404, 'Không tìm thấy sản phẩm');
    await removeImages(product.images);
};
