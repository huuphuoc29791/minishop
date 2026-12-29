// Document danh mục → object trả về cho API
const toCategoryJson = (category) => ({
    id: String(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description,
    productCount: category.productCount, // không populate thì không có trường này
});

export default toCategoryJson;
