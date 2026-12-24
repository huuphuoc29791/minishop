import * as categoryService from '../../services/category.service.js';
import flashRedirect from '../../utils/flashRedirect.js';
import toFormErrors from '../../utils/toFormErrors.js';

// Allowlist các trường của form danh mục
const pickCategory = (body) => ({name: body.name, description: body.description});

// GET /admin/categories
export const index = async (req, res) => {
    res.render('admin/categories/index', {
        title: 'Quản lý danh mục',
        list: await categoryService.listCategories(),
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
    await flashRedirect(req, res, '/admin/categories', 'Đã thêm danh mục');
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
    await flashRedirect(req, res, '/admin/categories', 'Đã cập nhật danh mục');
};

// DELETE /admin/categories/:id
export const destroy = async (req, res) => {
    try {
        await categoryService.deleteCategory(req.id);
    } catch (err) {
        if (err.status !== 409) throw err; // lỗi khác → errorHandler
        // 409: còn sản phẩm → quay về danh sách kèm lý do lấy từ Service
        return flashRedirect(req, res, '/admin/categories', err.message, 'danger');
    }
    await flashRedirect(req, res, '/admin/categories', 'Đã xóa danh mục');
};
