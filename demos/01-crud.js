// Demo: CRUD và Query Methods với Mongoose
// Chạy: node --env-file=.env demos/01-crud.js
import {connectDB, disconnectDB} from '../src/config/db.js';
import Product from '../src/models/product.model.js';
import Category from '../src/models/category.model.js';

await connectDB();
const phuKien = await Category.findOne({slug: 'phu-kien'});

// CREATE: create() = new Product(...) + save()
const created = await Product.create({
    name: 'Lót chuột Demo',
    slug: 'lot-chuot-demo',
    price: 150000,
    stock: 40,
    category: phuKien._id,
});
console.log('1. Đã tạo:', created.name, '| isActive:', created.isActive);

// READ nhiều document: find(filter) + sort, limit, select (projection)
const cheap = await Product.find({price: {$lt: 3000000}})
    .select('name price -_id') // chỉ lấy name, price; bỏ _id
    .sort({price: 1})
    .limit(2);
console.log('2. Rẻ nhất:', cheap.map((p) => `${p.name} (${p.price})`).join(', '));

// READ một document
const iphone = await Product.findOne({slug: 'iphone-16'});
const same = await Product.findById(iphone._id);
console.log('3. findOne/findById:', iphone.name, '=', same.name);

// Đếm và kiểm tra tồn tại
console.log('4. Số sản phẩm còn hàng:', await Product.countDocuments({stock: {$gt: 0}}));
console.log('5. Có sản phẩm slug "abc"?', await Product.exists({slug: 'abc'}));

// UPDATE: findByIdAndUpdate trả về document; 'after' → bản SAU khi sửa
const updated = await Product.findByIdAndUpdate(
    created._id,
    {$inc: {stock: -5}, price: 129000},
    {returnDocument: 'after', runValidators: true},
);
console.log('6. Sau cập nhật:', updated.price, updated.stock);

// UPDATE nhiều document: updateMany trả về số document khớp/đã sửa
const result = await Product.updateMany(
    {category: phuKien._id},
    {isActive: true},
);
console.log('7. updateMany:', result.matchedCount, 'khớp,', result.modifiedCount, 'đã sửa');

// DELETE
await Product.findByIdAndDelete(created._id);
console.log('8. Sau khi xóa:', await Product.findById(created._id));

await disconnectDB();
