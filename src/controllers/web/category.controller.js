import * as categoryService from '../../services/category.service.js';
import * as productService from '../../services/product.service.js';
import {parseProductQuery} from '../../utils/productQuery.js';

const PAGE_SIZE = 9;

// GET /categories
export const index = async (req, res) => {
    const list = await categoryService.listCategories({onlyActive: true});
    res.render('storefront/categories/index', {title: 'Danh mục sản phẩm', list});
};

// GET /categories/:id?page=...
export const show = async (req, res) => {
    const category = await categoryService.getCategoryById(req.id);
    // Dùng lại listProducts: danh mục lấy từ URL, chỉ sản phẩm đang bán
    const {products, pagination} = await productService.listProducts(
        {...parseProductQuery(req.query), categoryId: category.id, status: 'active'},
        PAGE_SIZE,
    );
    res.render('storefront/categories/detail', {
        title: category.name,
        category,
        products,
        pagination,
        filters: {}, // link phân trang của trang này chỉ cần ?page=
    });
};
