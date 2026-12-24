// Query Builder: ghép truy vấn từng bước, chỉ chạy khi await
import {connectDB, disconnectDB} from '../src/config/db.js';
import Product from '../src/models/product.model.js';

await connectDB();

// 1. Tạo Query: CHƯA có gì được gửi tới MongoDB
const query = Product.find({isActive: true});
console.log('1. Là Query, chưa phải kết quả:', query.constructor.name,
    Array.isArray(query));

// 2. Ghép thêm điều kiện tùy tình huống, giống các ô lọc trên trang web
const onlyInStock = true;
const maxPrice = 3000000;
if (onlyInStock) query.where('stock').gt(0);
if (maxPrice) query.where('price').lte(maxPrice);
query.sort({price: -1}).limit(3).select('name price');
console.log('2. Điều kiện:', JSON.stringify(query.getFilter()));

// 3. await → truy vấn được thực thi
const products = await query;
console.log('3. Kết quả:', products.map((p) => `${p.name} (${p.price})`).join(', '));

// 4. Mỗi Query chỉ chạy được MỘT lần
try {
    await query;
} catch (err) {
    console.log('4.', err.name);
}

// 5. Muốn chạy lại: clone()
console.log('5. clone:', (await query.clone()).length, 'sản phẩm');

await disconnectDB();
