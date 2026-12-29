// Document sản phẩm → object trả về cho API. Đây là "hợp đồng" với Frontend:
// chỉ các trường ghi ở đây mới ra ngoài, dù Schema có thêm trường gì sau này
const toProductJson = (product) => ({
    id: String(product._id),
    name: product.name,
    slug: product.slug,
    price: product.price,
    stock: product.stock,
    inStock: product.stock > 0,
    isActive: product.isActive,
    // category đã được populate. null: danh mục không còn tồn tại
    category: product.category && {
        id: String(product.category._id),
        name: product.category.name,
    },
    // Truy vấn lean() không tự điền giá trị mặc định cho document cũ thiếu trường
    description: product.description ?? '',
    specs: product.specs ?? [],
    images: product.images ?? [],
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
});

export default toProductJson;
