import {Schema, model} from 'mongoose';

// Trạng thái → nhãn hiển thị và màu badge của Bootstrap
export const ORDER_STATUS = {
    pending: {label: 'Chờ xác nhận', color: 'warning'},
    confirmed: {label: 'Đã xác nhận', color: 'info'},
    shipping: {label: 'Đang giao', color: 'primary'},
    delivered: {label: 'Đã giao', color: 'success'},
    cancelled: {label: 'Đã hủy', color: 'secondary'},
};

// Từ mỗi trạng thái được chuyển sang những trạng thái nào
export const STATUS_FLOW = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['shipping', 'cancelled'],
    shipping: ['delivered'],
    delivered: [],
    cancelled: [],
};

// Thông tin sản phẩm TẠI THỜI ĐIỂM MUA. Sau này sản phẩm đổi tên, đổi giá
// hoặc bị xóa thì đơn hàng cũ vẫn đúng
const orderItemSchema = new Schema(
    {
        productId: {type: Schema.Types.ObjectId, ref: 'Product', required: true},
        productName: {type: String, required: true},
        unitPrice: {type: Number, required: true, min: 0},
        quantity: {type: Number, required: true, min: 1, validate: Number.isInteger},
    },
    {_id: false},
);

const orderSchema = new Schema(
    {
        userId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
        items: {
            type: [orderItemSchema],
            validate: {validator: (list) => list.length > 0, message: 'Đơn hàng trống'},
        },
        totalAmount: {type: Number, required: true, min: 0},
        shippingAddress: {
            fullName: {
                type: String,
                trim: true,
                required: [true, 'Vui lòng nhập họ tên người nhận'],
                maxlength: [50, 'Họ tên tối đa 50 ký tự'],
            },
            phone: {
                type: String,
                trim: true,
                required: [true, 'Vui lòng nhập số điện thoại'],
                match: [/^0\d{9}$/, 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0'],
            },
            address: {
                type: String,
                trim: true,
                required: [true, 'Vui lòng nhập địa chỉ'],
                minlength: [10, 'Địa chỉ quá ngắn'],
                maxlength: [200, 'Địa chỉ tối đa 200 ký tự'],
            },
        },
        status: {type: String, enum: Object.keys(ORDER_STATUS), default: 'pending'},
        // Mã của một lần đặt hàng, chống bấm nút 2 lần tạo 2 đơn.
        // sparse: đơn cũ không có trường này thì không tính là trùng nhau
        checkoutId: {type: String, unique: true, sparse: true},
        paymentMethod: {type: String, enum: ['COD'], default: 'COD'},
    },
    {timestamps: true},
);

// Lịch sử đơn hàng: lọc theo khách, mới nhất trước
orderSchema.index({userId: 1, createdAt: -1});
// Trang quản trị, mới nhất trước: lọc theo trạng thái, hoặc xem tất cả
orderSchema.index({status: 1, createdAt: -1, _id: -1});
orderSchema.index({createdAt: -1, _id: -1});

// Mã ngắn để khách đọc qua điện thoại, ví dụ 'E44C2A17'
orderSchema.virtual('code').get(function () {
    return this.id.slice(-8).toUpperCase();
});

const Order = model('Order', orderSchema);

export default Order;
