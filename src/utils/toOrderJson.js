// Document đơn hàng → object trả về cho API
const toOrderJson = (order) => ({
    id: order.id,
    code: order.code,
    status: order.status,
    items: order.items.map((item) => ({
        productId: String(item.productId),
        productName: item.productName,
        unitPrice: item.unitPrice,
        quantity: item.quantity,
    })),
    totalAmount: order.totalAmount,
    shippingAddress: {
        fullName: order.shippingAddress.fullName,
        phone: order.shippingAddress.phone,
        address: order.shippingAddress.address,
    },
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
});

// Admin cần biết thêm ai đặt. userId đã được populate; null: tài khoản đã bị xóa
export const toAdminOrderJson = (order) => ({
    ...toOrderJson(order),
    customer: order.userId && {
        id: order.userId.id,
        name: order.userId.name,
        email: order.userId.email,
    },
});

export default toOrderJson;
