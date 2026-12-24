import {products} from '../data/products.js';
import slugify from '../utils/slugify.js';

// Bộ đếm id, không dùng products.length + 1 vì có thể trùng sau khi xóa
let nextId = Math.max(0, ...products.map((p) => p.id)) + 1;

// Model: nơi DUY NHẤT được đọc/ghi dữ liệu sản phẩm.
// Các hàm là async (trả về Promise) để buổi 8 thay bằng Mongoose
// mà Controller gần như không phải sửa.
const ProductModel = {
    findAll: async ({categoryId} = {}) => {
        if (categoryId) {
            return products.filter((p) => p.categoryId === categoryId);
        }
        return [...products];
    },

    findById: async (id) => products.find((p) => p.id === id) ?? null,

    create: async (data) => {
        const product = {id: nextId++, slug: slugify(data.name), isActive: true, ...data};
        products.push(product);
        return product;
    },

    update: async (id, data) => {
        const product = products.find((p) => p.id === id);
        if (!product) return null;
        Object.assign(product, data, {slug: slugify(data.name)});
        return product;
    },

    remove: async (id) => {
        const index = products.findIndex((p) => p.id === id);
        if (index === -1) return false;
        products.splice(index, 1);
        return true;
    },

    countByCategory: async (categoryId) =>
        products.filter((p) => p.categoryId === categoryId).length,
};

export default ProductModel;
