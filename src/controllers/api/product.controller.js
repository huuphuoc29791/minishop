import * as productService from '../../services/product.service.js';
import toProductJson from '../../utils/toProductJson.js';
import {parseProductBody} from '../../validators/api.validator.js';
import {parseApiProductQuery} from '../../validators/product-query.validator.js';

const isAdmin = (req) => req.user?.role === 'admin';

// GET /api/v1/products?q=&categoryId=&minPrice=&maxPrice=&stock=&sort=&page=&limit=
export const index = async (req, res) => {
    const {limit, ...filters} = parseApiProductQuery(req.query);
    if (!isAdmin(req)) filters.status = 'active'; // khách chỉ thấy sản phẩm đang bán
    const {products, pagination} = await productService.listProducts(filters, limit);
    const {page, total, totalPages} = pagination;
    res.json({
        data: products.map(toProductJson),
        meta: {page, limit, total, totalPages},
    });
};

// GET /api/v1/products/:id
export const show = async (req, res) => {
    const product = await productService.findProduct(req.id, {
        includeHidden: isAdmin(req),
    });
    res.json({data: toProductJson(product)});
};

// POST /api/v1/products → 201 Created + header Location
export const store = async (req, res) => {
    const product = await productService.createProduct(parseProductBody(req.body));
    res.status(201)
        .location(`/api/v1/products/${product.id}`)
        .json({data: toProductJson(product)});
};

// PATCH /api/v1/products/:id → chỉ sửa các trường được gửi
export const update = async (req, res) => {
    const product = await productService.updateProduct(req.id, parseProductBody(req.body));
    res.json({data: toProductJson(product)});
};

// PUT thay thế TOÀN BỘ: trường không gửi thì về mặc định. Trường bắt buộc
// không có mặc định (undefined) nên Schema sẽ báo thiếu
const EMPTY_PRODUCT = {
    name: undefined,
    price: undefined,
    stock: undefined,
    category: undefined,
    description: '',
    isActive: true,
    specs: [],
};

// PUT /api/v1/products/:id
export const replace = async (req, res) => {
    const data = {...EMPTY_PRODUCT, ...parseProductBody(req.body)};
    const product = await productService.updateProduct(req.id, data);
    res.json({data: toProductJson(product)});
};

// DELETE /api/v1/products/:id → 204 No Content, không có body
export const destroy = async (req, res) => {
    await productService.deleteProduct(req.id);
    res.status(204).end();
};
