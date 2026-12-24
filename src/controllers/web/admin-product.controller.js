import ProductModel from '../../models/product.model.js';
import CategoryModel from '../../models/category.model.js';
import validateProduct from '../../validators/product.validator.js';
import createHttpError from '../../utils/createHttpError.js';

// Thông báo hiển thị sau khi chuyển hướng (Post/Redirect/Get)
const MESSAGES = {
    created: 'Đã thêm sản phẩm',
    updated: 'Đã cập nhật sản phẩm',
    deleted: 'Đã xóa sản phẩm',
};

// GET /admin/products  (Read: danh sách)
export const index = async (req, res) => {
    const products = await ProductModel.findAll();
    res.render('admin/products/index', {
        title: 'Quản lý sản phẩm',
        products,
        message: MESSAGES[req.query.status] ?? null,
    });
};

// GET /admin/products/create  (Create: hiển thị form)
export const create = (req, res) => {
    res.render('admin/products/create', {title: 'Thêm sản phẩm', values: {}, errors: {}});
};

// POST /admin/products  (Create: lưu dữ liệu)
export const store = async (req, res) => {
    const categories = await CategoryModel.findAll();
    const {errors, data} = validateProduct(req.body, categories);

    if (Object.keys(errors).length > 0) {
        return res.status(422).render('admin/products/create', {
            title: 'Thêm sản phẩm',
            values: req.body,
            errors,
        });
    }

    await ProductModel.create(data);
    res.redirect(303, '/admin/products?status=created');
};

// GET /admin/products/:id/edit  (Update: hiển thị form)
export const edit = async (req, res, next) => {
    const product = await ProductModel.findById(req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.render('admin/products/edit', {title: 'Sửa sản phẩm', product, values: product, errors: {}});
};

// PUT /admin/products/:id  (Update: lưu thay đổi)
export const update = async (req, res, next) => {
    const product = await ProductModel.findById(req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }

    const categories = await CategoryModel.findAll();
    const {errors, data} = validateProduct(req.body, categories);

    if (Object.keys(errors).length > 0) {
        return res.status(422).render('admin/products/edit', {
            title: 'Sửa sản phẩm',
            product,
            values: req.body,
            errors,
        });
    }

    await ProductModel.update(req.id, data);
    res.redirect(303, '/admin/products?status=updated');
};

// DELETE /admin/products/:id  (Delete)
export const destroy = async (req, res, next) => {
    const deleted = await ProductModel.remove(req.id);
    if (!deleted) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.redirect(303, '/admin/products?status=deleted');
};
