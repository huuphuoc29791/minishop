import * as productService from '../../services/product.service.js';
import {SORT_OPTIONS, parseProductQuery} from '../../utils/productQuery.js';
import toFormErrors from '../../utils/toFormErrors.js';

const PAGE_SIZE = 10;

// Thông báo hiển thị sau khi chuyển hướng (Post/Redirect/Get)
const MESSAGES = {
    created: 'Đã thêm sản phẩm',
    updated: 'Đã cập nhật sản phẩm',
    deleted: 'Đã xóa sản phẩm',
};

// Allowlist: chỉ lấy các trường được phép từ form (chống Mass Assignment)
const pickProduct = (body) => ({
    name: body.name,
    price: body.price,
    stock: body.stock,
    category: body.category,
    description: body.description,
    isActive: body.isActive === 'on', // checkbox không chọn → trình duyệt không gửi gì
});

// GET /admin/products?q=...&status=...&page=...
export const index = async (req, res) => {
    const filters = parseProductQuery(req.query); // giữ nguyên status đã chọn
    const {products, pagination} = await productService.listProducts(
        filters,
        PAGE_SIZE,
    );
    res.render('admin/products/index', {
        title: 'Quản lý sản phẩm',
        products,
        pagination,
        filters,
        sortOptions: SORT_OPTIONS,
        message: MESSAGES[req.query.message] ?? null,
    });
};

// GET /admin/products/create
export const create = (req, res) => {
    res.render('admin/products/create', {
        title: 'Thêm sản phẩm', values: {}, errors: {},
    });
};

// POST /admin/products
export const store = async (req, res) => {
    const data = pickProduct(req.body);
    const renderErrors = (errors) => res.status(422).render('admin/products/create', {
        title: 'Thêm sản phẩm',
        values: data,
        errors,
    });

    if (req.uploadError) return renderErrors({images: req.uploadError});
    try {
        await productService.createProduct(data, req.files);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return renderErrors(errors);
    }
    res.redirect(303, '/admin/products?message=created');
};

// GET /admin/products/:id/edit
export const edit = async (req, res) => {
    const product = await productService.getProductById(req.id);
    res.render('admin/products/edit', {
        title: 'Sửa sản phẩm',
        product,
        values: product,
        errors: {},
    });
};

// PUT /admin/products/:id
export const update = async (req, res) => {
    const data = pickProduct(req.body);
    const renderErrors = async (errors) => res.status(422).render('admin/products/edit', {
        title: 'Sửa sản phẩm',
        product: await productService.getProductById(req.id), // để hiện lại ảnh hiện tại
        values: data,
        errors,
    });

    if (req.uploadError) return renderErrors({images: req.uploadError});
    try {
        await productService.updateProduct(req.id, data, req.files);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return renderErrors(errors);
    }
    res.redirect(303, '/admin/products?message=updated');
};

// DELETE /admin/products/:id
export const destroy = async (req, res) => {
    await productService.deleteProduct(req.id);
    res.redirect(303, '/admin/products?message=deleted');
};
