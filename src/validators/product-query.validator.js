import createFormError from '../utils/createFormError.js';
import {parseProductQuery} from '../utils/productQuery.js';

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// Trang web bỏ qua giá trị sai (người dùng sửa URL). API thì báo lỗi, vì giá trị sai
// là lỗi lập trình của client và cần được phát hiện sớm
export const parseApiProductQuery = (query) => {
    const filters = parseProductQuery(query);
    const errors = {};

    for (const [key, value] of Object.entries(query)) {
        if (value === '' || key === 'limit') continue;
        if (!Object.hasOwn(filters, key)) {
            errors[key] = 'Tham số này không được hỗ trợ';
        } else if (typeof value !== 'string' || String(filters[key]) !== value.trim()) {
            // parseProductQuery đã thay giá trị khác → giá trị gốc không hợp lệ
            errors[key] = 'Giá trị không hợp lệ';
        }
    }

    const limit = Number(query.limit || DEFAULT_LIMIT);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
        errors.limit = `Phải là số nguyên từ 1 đến ${MAX_LIMIT}`;
    }

    if (Object.keys(errors).length > 0) {
        const error = createFormError(errors);
        error.status = 400; // URL sai → 400, khác với body sai → 422
        error.message = 'Query String không hợp lệ';
        throw error;
    }
    return {...filters, limit};
};
