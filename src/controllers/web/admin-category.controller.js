import * as categoryService from '../../services/category.service.js';
import toFormErrors from '../../utils/toFormErrors.js';

const MESSAGES = {
    created: {type: 'success', text: 'Đã thêm danh mục'},
    updated: {type: 'success', text: 'Đã cập nhật danh mục'},
    deleted: {type: 'success', text: 'Đã xóa danh mục'},
    'has-products': {type: 'danger', text: 'Không thể xóa danh mục đang có sản phẩm'},
};

// Allowlist các trường của form danh mục
const pickCategory = (body) => ({name: body.name, description: body.description});

// GET /admin/categories
export const index = async (req, res) => {
    res.render('admin/categories/index', {
        title: 'Quản lý danh mục',
        list: await categoryService.listCategories(),
        message: MESSAGES[req.query.status] ?? null,
    });
};

// GET /admin/categories/create
export const create = (req, res) => {
    res.render('admin/categories/create', {title: 'Thêm danh mục', values: {}, errors: {}});
};

// POST /admin/categories
export const store = async (req, res) => {
    const data = pickCategory(req.body);
    try {
        await categoryService.createCategory(data);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('admin/categories/create', {
            title: 'Thêm danh mục', values: data, errors,
        });
    }
    res.redirect(303, '/admin/categories?status=created');
};

// GET /admin/categories/:id/edit
export const edit = async (req, res) => {
    const category = await categoryService.getCategoryById(req.id);
    res.render('admin/categories/edit', {
        title: 'Sửa danh mục', category, values: category, errors: {},
    });
};

// PUT /admin/categories/:id
export const update = async (req, res) => {
    const data = pickCategory(req.body);
    try {
        await categoryService.updateCategory(req.id, data);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('admin/categories/edit', {
            title: 'Sửa danh mục', category: {id: req.id}, values: data, errors,
        });
    }
    res.redirect(303, '/admin/categories?status=updated');
};

// DELETE /admin/categories/:id
export const destroy = async (req, res) => {
    try {
        await categoryService.deleteCategory(req.id);
    } catch (err) {
        // 409: còn sản phẩm → quay về danh sách kèm thông báo; lỗi khác → errorHandler
        if (err.status !== 409) throw err;
        return res.redirect(303, '/admin/categories?status=has-products');
    }
    res.redirect(303, '/admin/categories?status=deleted');
};
