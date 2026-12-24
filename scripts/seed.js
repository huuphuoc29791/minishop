// Database Seeding: xóa dữ liệu cũ và nạp dữ liệu mẫu cho MiniShop.
// Chạy: npm run seed
import {connectDB, disconnectDB} from '../src/config/db.js';
import Category from '../src/models/category.model.js';
import Product from '../src/models/product.model.js';
import slugify from '../src/utils/slugify.js';
import {categories} from './data/categories.js';
import {products} from './data/products.js';

const seed = async () => {
    await connectDB();

    // 1. Xóa dữ liệu cũ (xóa sản phẩm trước vì sản phẩm tham chiếu danh mục)
    await Product.deleteMany({});
    await Category.deleteMany({});

    // 2. Tạo danh mục; insertMany vẫn kiểm tra dữ liệu theo Schema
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
