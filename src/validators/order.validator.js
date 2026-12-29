import {isObjectIdOrHexString} from 'mongoose';
import {ORDER_STATUS} from '../models/order.model.js';
import {MAX_QUANTITY} from '../services/cart.service.js';
import createFormError from '../utils/createFormError.js';
import toText from '../utils/toText.js';
import {checkBody} from './api.validator.js';

const ORDER_TYPES = {
    items: 'array',
    shippingAddress: 'object',
    expectedTotal: 'number',
    checkoutId: 'string',
};
const MAX_ITEMS = 20;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

const isLine = (line) =>
    isObjectIdOrHexString(line?.productId)
    && Number.isInteger(line.quantity)
    && line.quantity >= 1
    && line.quantity <= MAX_QUANTITY;

const checkItems = (items) => {
    if (items.length < 1 || items.length > MAX_ITEMS) {
        return `Đơn hàng phải có từ 1 đến ${MAX_ITEMS} sản phẩm`;
    }
    if (!items.every(isLine)) {
        return `Mỗi dòng cần productId hợp lệ và quantity từ 1 đến ${MAX_QUANTITY}`;
    }
    const ids = new Set(items.map((line) => line.productId.toLowerCase()));
    return ids.size === items.length ? null : 'Một sản phẩm chỉ được xuất hiện một lần';
};

// JSON của client → dữ liệu cho orderService.createOrder
export const parseOrderBody = (body) => {
    checkBody(body, ORDER_TYPES);
    const errors = {};
    for (const field of Object.keys(ORDER_TYPES)) {
        if (body[field] === undefined) errors[field] = 'Trường này là bắt buộc';
    }
    if (!errors.checkoutId && !UUID.test(body.checkoutId)) {
        errors.checkoutId = 'Phải là một chuỗi UUID';
    }
    const itemsError = body.items && checkItems(body.items);
    if (itemsError) errors.items = itemsError;
    if (Object.keys(errors).length > 0) throw createFormError(errors);

    const {fullName, phone, address} = body.shippingAddress;
    return {
        // Chỉ lấy productId và quantity: client có gửi kèm giá cũng bị bỏ qua
        cart: body.items.map(({productId, quantity}) => ({productId, quantity})),
        shippingAddress: {
            fullName: toText(fullName), phone: toText(phone), address: toText(address),
        },
        expectedTotal: body.expectedTotal,
        checkoutId: body.checkoutId.toLowerCase(),
    };
};

const MAX_LIMIT = 50;
const isIntBetween = (value, min, max) =>
    Number.isInteger(value) && value >= min && value <= max;

// Query String của danh sách đơn hàng. Sai → 400, như API sản phẩm
export const parseOrderQuery = ({status = '', page = '1', limit = '10', ...rest}) => {
    const errors = {};
    for (const key of Object.keys(rest)) errors[key] = 'Tham số này không được hỗ trợ';
    const isStatus = typeof status === 'string' && Object.hasOwn(ORDER_STATUS, status);
    if (status !== '' && !isStatus) {
        errors.status = 'Trạng thái không hợp lệ';
    }
    if (!isIntBetween(Number(page), 1, Number.MAX_SAFE_INTEGER)) {
        errors.page = 'Phải là số nguyên từ 1';
    }
    if (!isIntBetween(Number(limit), 1, MAX_LIMIT)) {
        errors.limit = `Phải là số nguyên từ 1 đến ${MAX_LIMIT}`;
    }
    if (Object.keys(errors).length > 0) {
        const error = createFormError(errors);
        error.status = 400;
        error.message = 'Query String không hợp lệ';
        throw error;
    }
    return {status, page: Number(page), limit: Number(limit)};
};

export const parseStatusBody = (body) => {
    checkBody(body, {status: 'string'});
    if (!Object.hasOwn(ORDER_STATUS, body.status ?? '')) {
        throw createFormError({status: 'Trạng thái không hợp lệ'});
    }
    return body.status;
};
