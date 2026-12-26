import mongoose from 'mongoose';
import Order, {STATUS_FLOW} from '../models/order.model.js';
import Product from '../models/product.model.js';
import createHttpError from '../utils/createHttpError.js';
import stockMessage from '../utils/stockMessage.js';

// Trừ tồn kho MỘT sản phẩm. Kiểm tra và trừ trong cùng một lệnh (buổi 7):
// không ai chen vào giữa được
const takeStock = async ({productId, quantity}, session) => {
    const product = await Product.findOneAndUpdate(
        {_id: productId, isActive: true, stock: {$gte: quantity}},
        {$inc: {stock: -quantity}},
        {session},
    );
    if (product) return product;

    const current = await Product.findById(productId).session(session);
    throw createHttpError(409, current?.isActive
        ? stockMessage(current)
        : 'Có sản phẩm trong giỏ đã ngừng bán, vui lòng kiểm tra lại');
};

// Đặt hàng: trừ kho mọi sản phẩm VÀ tạo đơn, hoặc không làm gì cả.
// Service không nhận giá hay tổng tiền từ bên ngoài
export const createOrder = ({
                                userId, cart, shippingAddress, checkoutId, expectedTotal,
                            }) =>
    mongoose.connection.transaction(async (session) => {
        // Bấm nút 2 lần: lần sau nhận lại đúng đơn của lần trước
        const existing = await Order.findOne({checkoutId, userId}).session(session);
        if (existing) return existing;

        const items = [];
        // Tuần tự từng lệnh: transaction không hỗ trợ Promise.all
        for (const line of cart) {
            const product = await takeStock(line, session);
            items.push({
                productId: product._id,
                productName: product.name,
                unitPrice: product.price, // giá lấy từ database
                quantity: line.quantity,
            });
        }
        const totalAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
        // expectedTotal chỉ để SO SÁNH, không bao giờ được lưu làm tổng tiền
        if (totalAmount !== expectedTotal) {
            throw createHttpError(409, 'Giá sản phẩm vừa thay đổi, vui lòng xem lại giỏ hàng');
        }

        // create kèm session phải truyền MẢNG, kết quả cũng là mảng
        const [order] = await Order.create(
            [{userId, items, totalAmount, shippingAddress, checkoutId}],
            {session},
        );
        return order;
    });

export const listMyOrders = (userId) => Order.find({userId}).sort({createdAt: -1});

// Object-level Authorization: điều kiện sở hữu nằm NGAY TRONG truy vấn.
// Đơn của người khác coi như không tồn tại → 404
export const getMyOrder = async (id, userId) => {
    const order = await Order.findOne({_id: id, userId});
    if (!order) throw createHttpError(404, 'Không tìm thấy đơn hàng');
    return order;
};

// Hủy đơn VÀ hoàn tồn kho. filter chứa trạng thái đơn đang phải có, nên hai request
// hủy cùng lúc thì chỉ một request thành công, không hoàn kho 2 lần
const cancelOrder = (filter) =>
    mongoose.connection.transaction(async (session) => {
        const order = await Order.findOneAndUpdate(
            filter,
            {status: 'cancelled'},
            {session, returnDocument: 'after'},
        );
        if (!order) throw createHttpError(409, 'Không thể hủy đơn hàng ở trạng thái này');

        for (const {productId, quantity} of order.items) {
            await Product.updateOne(
                {_id: productId}, {$inc: {stock: quantity}}, {session},
            );
        }
        return order;
    });

// Khách chỉ được hủy đơn của mình, khi cửa hàng chưa xác nhận
export const cancelMyOrder = async (id, userId) => {
    await getMyOrder(id, userId); // đơn của người khác → 404
    return cancelOrder({_id: id, userId, status: 'pending'});
};

// ----- Quản trị -----

export const listOrders = async ({status, page}, pageSize) => {
    const filter = status ? {status} : {};
    const total = await Order.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(page, totalPages);
    const orders = await Order.find(filter)
        .sort({createdAt: -1, _id: -1})
        .skip((currentPage - 1) * pageSize)
        .limit(pageSize)
        .populate('userId', 'name email');
    return {orders, pagination: {page: currentPage, pageSize, total, totalPages}};
};

export const getOrderById = async (id) => {
    const order = await Order.findById(id).populate('userId', 'name email');
    if (!order) throw createHttpError(404, 'Không tìm thấy đơn hàng');
    return order;
};

export const updateOrderStatus = async (id, status) => {
    const order = await getOrderById(id);
    if (!STATUS_FLOW[order.status].includes(status)) {
        throw createHttpError(409, 'Không thể chuyển sang trạng thái này');
    }
    // Điều kiện status cũ: đề phòng khách vừa hủy đơn trong lúc admin đang xem
    const filter = {_id: id, status: order.status};
    if (status === 'cancelled') return cancelOrder(filter);

    const updated = await Order.findOneAndUpdate(
        filter, {status}, {returnDocument: 'after'},
    );
    if (!updated) throw createHttpError(409, 'Đơn hàng vừa thay đổi, vui lòng xem lại');
    return updated;
};

// Số liệu cho Dashboard. Doanh thu chỉ tính đơn ĐÃ GIAO
export const getOrderStats = async () => {
    const rows = await Order.aggregate([
        {$group: {_id: '$status', count: {$sum: 1}, amount: {$sum: '$totalAmount'}}},
    ]);
    const byStatus = Object.fromEntries(rows.map((row) => [row._id, row]));
    return {
        totalOrders: rows.reduce((sum, row) => sum + row.count, 0),
        pendingOrders: byStatus.pending?.count ?? 0,
        revenue: byStatus.delivered?.amount ?? 0,
    };
};
