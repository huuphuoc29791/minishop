// Nạp đơn hàng mẫu (buổi 11). Chạy: npm run seed:orders
// Cần chạy "npm run seed" và "npm run seed:users" TRƯỚC.
// Xóa MỌI đơn hàng rồi tạo 24 đơn cho An và Bình; không thay đổi tồn kho.
import {connectDB, disconnectDB} from '../src/config/db.js';
import {NODE_ENV} from '../src/config/env.js';
import Order from '../src/models/order.model.js';
import Product from '../src/models/product.model.js';
import User from '../src/models/user.model.js';

const DAY = 24 * 60 * 60 * 1000;
const TOTAL = 24;
const RECENT = ['pending', 'pending', 'pending', 'confirmed', 'confirmed', 'shipping'];
const ADDRESSES = {
    'an@minishop.test': {
        fullName: 'Nguyễn An', phone: '0901234567', address: '12 Nguyễn Trãi, Quận 1, TP.HCM',
    },
    'binh@minishop.test': {
        fullName: 'Trần Bình', phone: '0912345678', address: '45 Lê Lợi, Hải Châu, Đà Nẵng',
    },
};

const seedOrders = async () => {
    if (NODE_ENV === 'production') {
        throw new Error('Không nạp đơn hàng mẫu ở môi trường production');
    }
    await connectDB();
    const buyers = await User.find({email: {$in: Object.keys(ADDRESSES)}}).sort({email: 1});
    const products = await Product.find({isActive: true}).sort({slug: 1});
    if (buyers.length < 2 || products.length === 0) {
        throw new Error('Hãy chạy "npm run seed" và "npm run seed:users" trước');
    }

    // Đơn 0 là mới nhất; mỗi đơn cách nhau 3 ngày. 6 đơn mới nhất đang xử lý,
    // còn lại đã giao, cứ 6 đơn có 1 đơn bị hủy
    const orders = Array.from({length: TOTAL}, (_, i) => {
        const buyer = buyers[i % buyers.length];
        const items = Array.from({length: (i % 3) + 1}, (_, j) => {
            const product = products[(i * 5 + j * 7) % products.length];
            return {
                productId: product._id,
                productName: product.name,
                unitPrice: product.price,
                quantity: ((i + j) % 2) + 1,
            };
        });
        const createdAt = new Date(Date.now() - i * 3 * DAY - 60 * 60 * 1000);
        return {
            userId: buyer._id,
            items,
            totalAmount: items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
            shippingAddress: ADDRESSES[buyer.email],
            status: RECENT[i] ?? (i % 6 === 0 ? 'cancelled' : 'delivered'),
            createdAt,
            updatedAt: createdAt,
        };
    });

    await Order.deleteMany({});
    await Order.insertMany(orders);
    console.log(`Đã tạo ${orders.length} đơn hàng`);
};

try {
    await seedOrders();
} catch (err) {
    console.error('Seed thất bại:', err.message);
    process.exitCode = 1;
} finally {
    await disconnectDB();
}
