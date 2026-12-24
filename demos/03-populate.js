// Demo: Reference, populate và Embedded Schema
// Chạy: node --env-file=.env demos/03-populate.js
import {connectDB, disconnectDB} from '../src/config/db.js';
import Product from '../src/models/product.model.js';

await connectDB();

// 1. Không populate: category chỉ là ObjectId
const raw = await Product.findOne({slug: 'iphone-16'});
console.log('1.', raw.category);

// 2. populate: Mongoose truy vấn thêm collection categories rồi "ghép" vào
const full = await Product.findOne({slug: 'iphone-16'}).populate('category', 'name slug');
console.log('2.', full.category.name, '/', full.category.slug);

// 3. Lọc theo danh mục vẫn dùng _id (populate KHÔNG giúp lọc theo tên danh mục)
const phones = await Product.find({category: raw.category}).select('name');
console.log('3.', phones.map((p) => p.name).join(', '));

// 4. Embedded Schema: specs nằm trong document sản phẩm, thao tác như mảng
full.specs.push({label: 'Màu sắc', value: 'Đen'});
await full.save();
console.log('4.', full.specs.map((s) => `${s.label}: ${s.value}`).join(' | '));

// 5. Subdocument cũng được kiểm tra theo specSchema
full.specs.push({label: 'Pin'}); // thiếu value
try {
    await full.save();
} catch (err) {
    console.log('5.', Object.keys(err.errors).join(', '));
}

// Dọn dẹp: xóa thông số vừa thêm
await Product.updateOne({_id: full._id}, {$pull: {specs: {label: 'Màu sắc'}}});
await disconnectDB();
