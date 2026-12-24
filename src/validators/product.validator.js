// Kiểm tra dữ liệu form sản phẩm ở phía SERVER.
// Trả về: errors (lỗi theo từng trường) và data (dữ liệu đã làm sạch, đúng kiểu).
const validateProduct = (body, categories) => {
    const errors = {};

    // Chỉ lấy các trường được phép (allowlist), bỏ qua mọi trường lạ
    const name = String(body.name ?? '').trim();
    const price = Number(body.price);
    const stock = Number(body.stock);
    const categoryId = Number(body.categoryId);
    const description = String(body.description ?? '').trim();

    if (name.length < 2 || name.length > 100) {
        errors.name = 'Tên sản phẩm phải từ 2 đến 100 ký tự';
    }
    if (body.price === '' || !Number.isInteger(price) || price <= 0) {
        errors.price = 'Giá phải là số nguyên lớn hơn 0';
    }
    if (body.stock === '' || !Number.isInteger(stock) || stock < 0) {
        errors.stock = 'Tồn kho phải là số nguyên không âm';
    }
    if (!categories.some((c) => c.id === categoryId)) {
        errors.categoryId = 'Vui lòng chọn danh mục hợp lệ';
    }
    if (description.length > 1000) {
        errors.description = 'Mô tả tối đa 1000 ký tự';
    }

    return {errors, data: {name, price, stock, categoryId, description}};
};

export default validateProduct;
