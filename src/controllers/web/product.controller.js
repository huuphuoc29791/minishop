import * as productService from '../../services/product.service.js';
import {SORT_OPTIONS, parseProductQuery} from '../../utils/productQuery.js';

const PAGE_SIZE = 9;

// GET /products?q=...&categoryId=...&minPrice=...&stock=...&sort=...&page=...
export const index = async (req, res) => {
    const filters = parseProductQuery(req.query);
    filters.status = ''; // khách hàng không được chọn trạng thái
    const {products, pagination} = await productService.listProducts(
        {...filters, status: 'active'}, // luôn chỉ lấy sản phẩm đang bán
        PAGE_SIZE,
    );
    res.render('storefront/products/index', {
        title: 'Sản phẩm',
        products,
        pagination,
        filters,
        sortOptions: SORT_OPTIONS,
    });
};

// GET /products/:id
export const show = async (req, res) => {
    const product = await productService.getActiveProduct(req.id);
    res.render('storefront/products/detail', {title: product.name, product});
};
