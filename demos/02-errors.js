// Demo: các lỗi thường gặp. Chạy: node --env-file=.env demos/02-errors.js
import {connectDB, disconnectDB} from '../src/config/db.js';
import Product from '../src/models/product.model.js';

await connectDB();

// 1. ValidationError: vi phạm luật trong Schema (chưa ghi gì vào database)
try {
    await Product.create({name: 'A', price: -10, stock: 2.5});
} catch (err) {
    console.log('1.', err.name);
    for (const [field, detail] of Object.entries(err.errors)) {
        console.log(`   ${field}: ${detail.message}`);
    }
}

// 2. CastError: giá trị không đổi được sang kiểu của Schema
try {
    await Product.findById('123');
} catch (err) {
    console.log('2.', err.name, '-', err.message);
}

// 3. Duplicate Key: vi phạm unique index (slug đã tồn tại)
try {
    const iphone = await Product.findOne({slug: 'iphone-16'});
    await Product.create({
        name: 'iPhone 16',
        slug: 'iphone-16',
        price: 1,
        stock: 1,
        category: iphone.category,
    });
} catch (err) {
    console.log('3.', err.name, '- code:', err.code);
}

// 4. Update Validators: mặc định update KHÔNG kiểm tra Schema!
const iphone = await Product.findOne({slug: 'iphone-16'});
await Product.updateOne({_id: iphone._id}, {price: -1});
const saved = await Product.findById(iphone._id);
console.log('4a. Không runValidators, giá đã bị lưu:', saved.price);
try {
    await Product.updateOne({_id: iphone._id}, {price: -2}, {runValidators: true});
} catch (err) {
    console.log('4b. Có runValidators:', err.errors.price.message);
}
await Product.updateOne({_id: iphone._id}, {price: 22990000}); // trả giá cũ

await disconnectDB();
