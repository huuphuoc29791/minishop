// Kiểm tra dữ liệu form danh mục.
// categories: danh sách hiện có (để kiểm tra trùng tên); currentId: id đang sửa (nếu có)
const validateCategory = (body, categories, currentId = null) => {
    const errors = {};
    const name = String(body.name ?? '').trim();
    const description = String(body.description ?? '').trim();

    if (name.length < 2 || name.length > 50) {
        errors.name = 'Tên danh mục phải từ 2 đến 50 ký tự';
    } else if (
        categories.some((c) => c.id !== currentId && c.name.toLowerCase() === name.toLowerCase())
    ) {
        errors.name = 'Tên danh mục đã tồn tại';
    }
    if (description.length > 255) {
        errors.description = 'Mô tả tối đa 255 ký tự';
    }

    return {errors, data: {name, description}};
};

export default validateCategory;
