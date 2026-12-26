import {randomUUID} from 'node:crypto';
import {getCartDetails} from '../../services/cart.service.js';
import * as orderService from '../../services/order.service.js';
import flashRedirect from '../../utils/flashRedirect.js';
import toFormErrors from '../../utils/toFormErrors.js';
import toText from '../../utils/toText.js';

// Allowlist: chỉ nhận địa chỉ. KHÔNG nhận giá, tổng tiền, status, userId
const pickAddress = (body = {}) => ({
    fullName: toText(body.fullName),
    phone: toText(body.phone),
    address: toText(body.address),
});

const renderCheckout = async (req, res, values, errors = {}) => {
    const details = await getCartDetails(req.session.cart ?? []);
    if (!details.canCheckout) {
        return flashRedirect(req, res, '/cart', 'Vui lòng kiểm tra lại giỏ hàng', 'warning');
    }
    // Mỗi lần đặt hàng một mã. Tải lại trang vẫn giữ mã cũ
    req.session.checkoutId ??= randomUUID();
    res.render('storefront/checkout', {title: 'Đặt hàng', ...details, values, errors});
};

// GET /orders/checkout
export const checkout = (req, res) =>
    renderCheckout(req, res, {fullName: req.user.name});

// POST /orders
export const store = async (req, res) => {
    const cart = req.session.cart ?? [];
    if (cart.length === 0) {
        return flashRedirect(req, res, '/cart', 'Giỏ hàng đang trống', 'warning');
    }
    if (!req.session.checkoutId) return res.redirect(303, '/orders/checkout');
    const shippingAddress = pickAddress(req.body);
    let order;
    try {
        order = await orderService.createOrder({
            userId: req.user.id,
            cart,
            shippingAddress,
            checkoutId: req.session.checkoutId,
            expectedTotal: Number(req.body?.expectedTotal),
        });
    } catch (err) {
        if (err.status === 409) {
            return flashRedirect(req, res, '/cart', err.message, 'danger');
        }
        const errors = toFormErrors(err);
        if (!errors) throw err;
        res.status(422);
        return renderCheckout(req, res, shippingAddress, errors);
    }
    req.session.cart = []; // CHỈ xóa giỏ sau khi transaction thành công
    delete req.session.checkoutId; // lần đặt sau dùng mã mới
    await flashRedirect(req, res, `/orders/${order.id}`, 'Đặt hàng thành công!');
};

// GET /orders
export const index = async (req, res) => {
    const orders = await orderService.listMyOrders(req.user.id);
    res.render('storefront/orders/index', {title: 'Đơn hàng của tôi', orders});
};

// GET /orders/:id
export const show = async (req, res) => {
    const order = await orderService.getMyOrder(req.id, req.user.id);
    res.render('storefront/orders/detail', {title: `Đơn hàng ${order.code}`, order});
};

// PUT /orders/:id/cancel
export const cancel = async (req, res) => {
    const url = `/orders/${req.id}`;
    try {
        await orderService.cancelMyOrder(req.id, req.user.id);
    } catch (err) {
        if (err.status !== 409) throw err;
        return flashRedirect(req, res, url, err.message, 'danger');
    }
    await flashRedirect(req, res, url, 'Đã hủy đơn hàng');
};
