// Database Seeding (bản buổi 9): xóa dữ liệu cũ, nạp 3 danh mục và 30 sản phẩm,
// đồng thời dọn các ảnh đã tải lên. Chạy: npm run seed
import path from 'node:path';
import {readdir, unlink} from 'node:fs/promises';
import {connectDB, disconnectDB} from '../src/config/db.js';
import {IS_PRODUCTION} from '../src/config/env.js';
import Category from '../src/models/category.model.js';
import Product from '../src/models/product.model.js';
import slugify from '../src/utils/slugify.js';
import {categories} from './data/categories.js';
import {products} from './data/products.js';

const IMAGE_DIR = path.join(import.meta.dirname, '..', 'uploads', 'products');

// Sản phẩm cũ bị xóa → ảnh của chúng thành file "mồ côi", cần dọn theo
const clearImages = async () => {
    try {
        const files = await readdir(IMAGE_DIR);
        await Promise.all(files.map((file) => unlink(path.join(IMAGE_DIR, file))));
    } catch (err) {
        if (err.code !== 'ENOENT') throw err; // ENOENT: chưa từng tải ảnh nào
    }
};

const seed = async () => {
    await connectDB();
    // Production: chỉ nạp khi database còn trống, không bao giờ xóa dữ liệu thật
    if (IS_PRODUCTION && await Product.exists({})) {
        throw new Error('Database production đã có sản phẩm, không nạp lại');
    }

    // 1. Xóa dữ liệu cũ (xóa sản phẩm trước vì sản phẩm tham chiếu danh mục)
    await Product.deleteMany({});
    await Category.deleteMany({});
    if (!IS_PRODUCTION) await clearImages(); // ảnh trên máy này thuộc database ở máy này

    // 2. Tạo danh mục
    const createdCategories = await Category.insertMany(
        categories.map((c) => ({...c, slug: slugify(c.name)})),
    );

    // 3. Bảng tra slug → _id, ví dụ { laptop: ObjectId('...') }
    const idBySlug = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]));

    // 4. Tạo sản phẩm, đổi slug danh mục thành ObjectId
    const createdProducts = await Product.insertMany(
        products.map((p) => ({
            ...p,
            slug: slugify(p.name),
            category: idBySlug[p.category],
        })),
    );

    console.log(`Đã tạo ${createdCategories.length} danh mục, ${createdProducts.length} sản phẩm`);
};

try {
    await seed();
} catch (err) {
    console.error('Seed thất bại:', err.message);
    process.exitCode = 1; // báo lỗi cho Terminal nhưng vẫn chạy khối finally
} finally {
    await disconnectDB();
}
