import CategoryModel from '../../models/category.model.js';
import ProductModel from '../../models/product.model.js';
import validateCategory from '../../validators/category.validator.js';
import createHttpError from '../../utils/createHttpError.js';

const MESSAGES = {
    created: {type: 'success', text: 'Đã thêm danh mục'},
    updated: {type: 'success', text: 'Đã cập nhật danh mục'},
    deleted: {type: 'success', text: 'Đã xóa danh mục'},
    'has-products': {type: 'danger', text: 'Không thể xóa danh mục đang có sản phẩm'},
};

// GET /admin/categories
export const index = async (req, res) => {
    const categories = await CategoryModel.findAll();
    const list = await Promise.all(
        categories.map(async (c) => ({...c, productCount: await ProductModel.countByCategory(c.id)})),
    );
    res.render('admin/categories/index', {
        title: 'Quản lý danh mục',
        list,
        message: MESSAGES[req.query.status] ?? null,
    });
};

// GET /admin/categories/create
export const create = (req, res) => {
    res.render('admin/categories/create', {title: 'Thêm danh mục', values: {}, errors: {}});
};

// POST /admin/categories
export const store = async (req, res) => {
    const {errors, data} = validateCategory(req.body, await CategoryModel.findAll());
    if (Object.keys(errors).length > 0) {
        return res.status(422).render('admin/categories/create', {
            title: 'Thêm danh mục',
            values: req.body,
            errors,
        });
    }
    await CategoryModel.create(data);
    res.redirect(303, '/admin/categories?status=created');
};

// GET /admin/categories/:id/edit
export const edit = async (req, res, next) => {
    const category = await CategoryModel.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    res.render('admin/categories/edit', {title: 'Sửa danh mục', category, values: category, errors: {}});
};

// PUT /admin/categories/:id
export const update = async (req, res, next) => {
    const category = await CategoryModel.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const {errors, data} = validateCategory(req.body, await CategoryModel.findAll(), category.id);
    if (Object.keys(errors).length > 0) {
        return res.status(422).render('admin/categories/edit', {
            title: 'Sửa danh mục',
            category,
            values: req.body,
            errors,
        });
    }
    await CategoryModel.update(category.id, data);
    res.redirect(303, '/admin/categories?status=updated');
};

// DELETE /admin/categories/:id
export const destroy = async (req, res, next) => {
    const category = await CategoryModel.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    // Không cho xóa danh mục còn sản phẩm (tránh sản phẩm "mồ côi")
    if ((await ProductModel.countByCategory(category.id)) > 0) {
        return res.redirect(303, '/admin/categories?status=has-products');
    }
    await CategoryModel.remove(category.id);
    res.redirect(303, '/admin/categories?status=deleted');
};
