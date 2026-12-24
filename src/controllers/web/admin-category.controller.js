import Category from '../../models/category.model.js';
import Product from '../../models/product.model.js';
import slugify from '../../utils/slugify.js';
import toFormErrors from '../../utils/toFormErrors.js';
import createHttpError from '../../utils/createHttpError.js';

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
    const categories = await Category.find().sort({_id: 1});
    const list = await Promise.all(
        categories.map(async (category) => ({
            category,
            productCount: await Product.countDocuments({category: category._id}),
        })),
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
    const data = pickCategory(req.body);
    try {
        await Category.create({...data, slug: slugify(String(data.name ?? ''))});
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('admin/categories/create', {
            title: 'Thêm danh mục',
            values: req.body,
            errors,
        });
    }
    res.redirect(303, '/admin/categories?status=created');
};

// GET /admin/categories/:id/edit
export const edit = async (req, res, next) => {
    const category = await Category.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    res.render('admin/categories/edit', {
        title: 'Sửa danh mục',
        category,
        values: category,
        errors: {},
    });
};

// PUT /admin/categories/:id
export const update = async (req, res, next) => {
    const category = await Category.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    const data = pickCategory(req.body);
    try {
        category.set({...data, slug: slugify(String(data.name ?? ''))});
        // Giữ nguyên tên → slug không đổi → không bị báo trùng với chính nó
        await category.save();
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('admin/categories/edit', {
            title: 'Sửa danh mục',
            category,
            values: req.body,
            errors,
        });
    }
    res.redirect(303, '/admin/categories?status=updated');
};

// DELETE /admin/categories/:id
export const destroy = async (req, res, next) => {
    const category = await Category.findById(req.id);
    if (!category) {
        return next(createHttpError(404, 'Không tìm thấy danh mục'));
    }
    // Không cho xóa danh mục còn sản phẩm (tránh tham chiếu tới _id không tồn tại)
    if (await Product.exists({category: category._id})) {
        return res.redirect(303, '/admin/categories?status=has-products');
    }
    await category.deleteOne();
    res.redirect(303, '/admin/categories?status=deleted');
};
