// Hai khách cùng mua chiếc cuối cùng. Chạy: node --env-file=.env demos/07-last-item.js
import {Types} from 'mongoose';
import {connectDB, disconnectDB} from '../src/config/db.js';
import Category from '../src/models/category.model.js';
import Order from '../src/models/order.model.js';
import Product from '../src/models/product.model.js';
import {createOrder} from '../src/services/order.service.js';

await connectDB();
const category = await Category.findOne();
const [last, plenty] = await Product.create([
    {name: 'Demo chiếc cuối', price: 100000, stock: 1, category},
    {name: 'Demo còn nhiều', price: 50000, stock: 10, category},
]);
const userIds = [new Types.ObjectId(), new Types.ObjectId()]; // 2 khách tạm
const shippingAddress = {
    fullName: 'Khách demo', phone: '0900000000', address: '1 Đường Demo, Hà Nội',
};
const stockOf = async (product) => (await Product.findById(product.id)).stock;

// 1. CÁCH SAI: đọc tồn kho, kiểm tra bằng JavaScript, rồi mới trừ
const buyWrong = async () => {
    const product = await Product.findById(last.id);
    if (product.stock < 1) return 'hết hàng';
    await Product.updateOne({_id: last.id}, {$inc: {stock: -1}});
    return 'mua được';
};
console.log('1. Cách sai :', await Promise.all([buyWrong(), buyWrong()]));
console.log('   Tồn kho  :', await stockOf(last));

// 2. CÁCH ĐÚNG: createOrder. Giỏ có 1 món còn nhiều và 1 món chỉ còn 1 chiếc
await Product.updateOne({_id: last.id}, {stock: 1});
const cart = [
    {productId: plenty.id, quantity: 2},
    {productId: last.id, quantity: 1},
];
const buy = async (userId) => {
    try {
        await createOrder({
            userId, cart, shippingAddress,
            checkoutId: String(userId), // mỗi khách một mã đặt hàng
            expectedTotal: 200000, // 2 × 50.000 + 1 × 100.000
        });
        return 'mua được';
    } catch (err) {
        return err.message;
    }
};
console.log('2. Cách đúng:', await Promise.all(userIds.map(buy)));
console.log('   Tồn kho  :', await stockOf(last), '| món còn nhiều:', await stockOf(plenty));
console.log('   Số đơn   :', await Order.countDocuments({userId: {$in: userIds}}));

// Dọn dữ liệu demo
await Order.deleteMany({userId: {$in: userIds}});
await Product.deleteMany({_id: {$in: [last.id, plenty.id]}});
await disconnectDB();
