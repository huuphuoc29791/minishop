// So sánh 3 cách lấy 30 sản phẩm kèm tên danh mục.
// Chạy: node --env-file=.env demos/13-n-plus-1.js   (sau khi npm run seed)
import mongoose from 'mongoose';
import {connectDB, disconnectDB} from '../src/config/db.js';
import Category from '../src/models/category.model.js';
import Product from '../src/models/product.model.js';

await connectDB();
let queries = 0;
mongoose.set('debug', () => {
    queries += 1;
}); // Mongoose gọi hàm này mỗi truy vấn

const measure = async (label, run) => {
    await run(); // chạy nháp một lần để lần đo không tính thời gian mở kết nối
    queries = 0;
    const start = performance.now();
    for (let i = 0; i < 20; i += 1) await run();
    const ms = (performance.now() - start) / 20;
    console.log(`${label.padEnd(26)} ${queries / 20} truy vấn   ${ms.toFixed(1)} ms`);
};

await measure('1. Truy vấn trong vòng lặp', async () => {
    const products = await Product.find(); // 1 truy vấn
    for (const product of products) {
        product.category = await Category.findById(product.category); // + N truy vấn
    }
});
await measure('2. populate', () => Product.find().populate('category', 'name'));
await measure('3. populate + lean', () =>
    Product.find().populate('category', 'name').lean());

await disconnectDB();
