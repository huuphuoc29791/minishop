import * as cartService from '../../services/cart.service.js';
import flashRedirect from '../../utils/flashRedirect.js';

const getCart = (req) => req.session.cart ?? [];

// GET /cart
export const show = async (req, res) => {
    const details = await cartService.getCartDetails(getCart(req));
    // Sản phẩm đã xóa hoặc đã ẩn không còn trong items → bỏ khỏi session luôn
    req.session.cart = details.items.map(({product, quantity}) => (
        {productId: String(product._id), quantity}
    ));
    res.render('storefront/cart', {
        title: 'Giỏ hàng', ...details, maxQuantity: cartService.MAX_QUANTITY,
    });
};

// Dùng chung cho Thêm và Cập nhật: lưu giỏ mới, hoặc báo lý do không được
const saveCart = async (req, res, changeCart, text) => {
    try {
        req.session.cart = await changeCart();
    } catch (err) {
        if (![404, 409].includes(err.status)) throw err;
        return flashRedirect(req, res, '/cart', err.message, 'danger');
    }
    await flashRedirect(req, res, '/cart', text);
};

// POST /cart/:id   (quantity)
export const add = (req, res) => {
    const quantity = Number(req.body?.quantity ?? 1);
    return saveCart(
        req, res,
        () => cartService.addItem(getCart(req), req.id, quantity),
        'Đã thêm vào giỏ hàng',
    );
};

// PUT /cart/:id   (quantity)
export const update = (req, res) => {
    const quantity = Number(req.body?.quantity);
    return saveCart(
        req, res,
        () => cartService.setQuantity(getCart(req), req.id, quantity),
        'Đã cập nhật số lượng',
    );
};

// DELETE /cart/:id
export const remove = async (req, res) => {
    req.session.cart = cartService.removeItem(getCart(req), req.id);
    await flashRedirect(req, res, '/cart', 'Đã xóa khỏi giỏ hàng');
};
