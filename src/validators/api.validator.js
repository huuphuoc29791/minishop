import createFormError from '../utils/createFormError.js';

const TYPE_LABELS = {
    string: 'một chuỗi',
    number: 'một số',
    boolean: 'true hoặc false',
    array: 'một mảng',
    object: 'một object',
};

// typeof null và typeof [] đều là 'object' nên phải tách riêng
const typeOf = (value) => {
    if (value === null) return 'null';
    return Array.isArray(value) ? 'array' : typeof value;
};

// Kiểm tra TÊN và KIỂU của từng trường. Các luật còn lại (độ dài, giá > 0, danh mục
// tồn tại...) đã có trong Schema, không viết lại
export const checkBody = (body, types) => {
    const errors = {};
    for (const [field, value] of Object.entries(body)) {
        if (!Object.hasOwn(types, field)) {
            errors[field] = 'Trường này không được hỗ trợ';
        } else if (typeOf(value) !== types[field]) {
            errors[field] = `Giá trị phải là ${TYPE_LABELS[types[field]]}`;
        }
    }
    if (Object.keys(errors).length > 0) throw createFormError(errors);
};

const PRODUCT_TYPES = {
    name: 'string',
    price: 'number',
    stock: 'number',
    categoryId: 'string',
    description: 'string',
    isActive: 'boolean',
    specs: 'array',
};

// Dấu ?. để null hoặc số trong mảng không làm hỏng chương trình
const isSpec = (item) =>
    typeof item?.label === 'string' && typeof item?.value === 'string';

// JSON của client → dữ liệu cho Service. Trường không gửi thì không có trong kết quả
export const parseProductBody = (body) => {
    checkBody(body, PRODUCT_TYPES);
    const {categoryId, ...data} = body;
    if (data.specs && !data.specs.every(isSpec)) {
        throw createFormError({specs: 'Mỗi thông số phải có dạng { label, value }'});
    }
    if (categoryId !== undefined) data.category = categoryId;
    return data;
};

const CATEGORY_TYPES = {name: 'string', description: 'string'};

export const parseCategoryBody = (body) => {
    checkBody(body, CATEGORY_TYPES);
    return body;
};
