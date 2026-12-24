// Hook, Virtual và lean()
import {connectDB, disconnectDB} from '../src/config/db.js';
import Category from '../src/models/category.model.js';
import Product from '../src/models/product.model.js';

await connectDB();
await Product.deleteMany({name: /^Demo/});
const category = await Category.findOne({slug: 'phu-kien'});

// 1. Hook pre('validate') tự tạo slug
const doc = await Product.create({
    name: 'Demo Ốp lưng', price: 90000, stock: 0, category,
});
console.log('1. create:', doc.slug);
doc.name = 'Demo Ốp lưng trong suốt';
await doc.save();
console.log('   save:', doc.slug);

// 2. updateOne KHÔNG chạy hook của document → slug cũ còn nguyên
await Product.updateOne({_id: doc._id}, {name: 'Demo Đế sạc'});
const updated = await Product.findById(doc._id);
console.log('2. updateOne:', updated.name, '|', updated.slug);

// 3. Virtual: tính khi đọc, không có trong MongoDB
console.log('3. Virtual:', updated.inStock, updated.thumbnail);

// 4. lean(): object thường, không có virtual, id, save()
const plain = await Product.findById(doc._id).lean();
console.log('4. lean:', plain.inStock, plain.id, typeof plain.save,
    '| _id:', typeof plain._id);

await doc.deleteOne();
await disconnectDB();
