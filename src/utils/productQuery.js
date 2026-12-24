import {isObjectIdOrHexString} from 'mongoose';
import slugify from './slugify.js';

// Allowlist các kiểu sắp xếp: khóa trên URL → nhãn hiển thị và điều kiện sort.
// _id đứng cuối để thứ tự luôn cố định khi nhiều sản phẩm bằng nhau
export const SORT_OPTIONS = {
    newest: {label: 'Mới nhất', sort: {createdAt: -1, _id: -1}},
    'price-asc': {label: 'Giá tăng dần', sort: {price: 1, _id: -1}},
    'price-desc': {label: 'Giá giảm dần', sort: {price: -1, _id: -1}},
    'name-asc': {label: 'Tên A–Z', sort: {slug: 1}}, // slug không dấu, không trùng
};

// Query String luôn do người dùng kiểm soát: chỉ nhận chuỗi, bỏ qua mảng/object
const toText = (value) => (typeof value === 'string' ? value.trim() : '');

const toPrice = (value) => {
    const text = toText(value);
    const number = Number(text);
    return text !== '' && Number.isInteger(number) && number >= 0 ? number : null;
};

const toPage = (value) => {
    const number = Number(toText(value));
    return Number.isSafeInteger(number) && number >= 1 ? number : 1;
};

const oneOf = (value, allowed, fallback) =>
    (allowed.includes(value) ? value : fallback);

// 1. Đọc req.query → object đã làm sạch, giá trị sai được thay bằng mặc định
export const parseProductQuery = (query) => ({
    q: toText(query.q).slice(0, 100),
    categoryId: isObjectIdOrHexString(query.categoryId) ? query.categoryId : '',
    minPrice: toPrice(query.minPrice),
    maxPrice: toPrice(query.maxPrice),
    stock: oneOf(query.stock, ['in', 'out'], ''),
    status: oneOf(query.status, ['active', 'hidden'], ''),
    sort: oneOf(query.sort, Object.keys(SORT_OPTIONS), 'newest'),
    page: toPage(query.page),
});

// Thêm \ trước ký tự đặc biệt của Regular Expression: 'c++' → 'c\+\+'
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 2. Dynamic Query: chỉ thêm điều kiện mà người dùng thật sự chọn
export const buildProductFilter = (filters) => {
    const {q, categoryId, minPrice, maxPrice, stock, status} = filters;
    const filter = {};

    if (q) {
        filter.$or = [{name: {$regex: escapeRegex(q), $options: 'i'}}];
        // Tìm thêm trên slug để gõ không dấu vẫn ra: 'ban phim' → 'ban-phim'
        const slug = slugify(q);
        if (slug) filter.$or.push({slug: {$regex: slug}});
    }

    if (categoryId) filter.category = categoryId;

    if (minPrice !== null || maxPrice !== null) {
        filter.price = {};
        if (minPrice !== null) filter.price.$gte = minPrice;
        if (maxPrice !== null) filter.price.$lte = maxPrice;
    }

    if (stock === 'in') filter.stock = {$gt: 0};
    if (stock === 'out') filter.stock = 0;

    if (status === 'active') filter.isActive = true;
    if (status === 'hidden') filter.isActive = false;

    return filter;
};
