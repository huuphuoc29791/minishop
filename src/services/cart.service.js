import Product from '../models/product.model.js';
import createHttpError from '../utils/createHttpError.js';
import stockMessage from '../utils/stockMessage.js';
import {getActiveProduct} from './product.service.js';

// Giỏ hàng là mảng [{ productId, quantity }]. KHÔNG lưu tên, giá, tồn kho:
// các thông tin đó luôn đọc mới từ database.
export const MAX_QUANTITY = 10; // số lượng tối đa của mỗi sản phẩm

const getQuantity = (cart, productId) =>
    cart.find((line) => line.productId === productId)?.quantity ?? 0;

// Đặt số lượng cho một sản phẩm đã có hoặc chưa có trong giỏ. Trả về giỏ MỚI
export const setQuantity = async (cart, productId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
        throw createHttpError(409, `Mỗi sản phẩm được mua từ 1 đến ${MAX_QUANTITY} chiếc`);
    }
    const product = await getActiveProduct(productId); // không có hoặc đang ẩn → 404
    if (quantity > product.stock) {
        throw createHttpError(409, stockMessage(product));
    }
    if (getQuantity(cart, productId) === 0) return [...cart, {productId, quantity}];
    return cart.map((line) =>
        (line.productId === productId ? {productId, quantity} : line));
};

// Thêm vào giỏ: đã có thì cộng dồn số lượng
export const addItem = (cart, productId, quantity) =>
    setQuantity(cart, productId, getQuantity(cart, productId) + quantity);

export const removeItem = (cart, productId) =>
    cart.filter((line) => line.productId !== productId);

// Ghép giỏ hàng với dữ liệu MỚI NHẤT trong database để hiển thị
export const getCartDetails = async (cart) => {
    const ids = cart.map((line) => line.productId);
    const products = await Product.find({_id: {$in: ids}, isActive: true}).lean();
    const productById = new Map(products.map((p) => [String(p._id), p]));

    const items = cart
        .filter((line) => productById.has(line.productId)) // bỏ sản phẩm đã xóa, đã ẩn
        .map(({productId, quantity}) => {
            const product = productById.get(productId);
            return {
                product,
                quantity,
                lineTotal: product.price * quantity,
                enoughStock: product.stock >= quantity,
            };
        });

    return {
        items,
        totalAmount: items.reduce((sum, item) => sum + item.lineTotal, 0),
        canCheckout: items.length > 0 && items.every((item) => item.enoughStock),
    };
};
