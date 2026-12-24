import Product from '../../models/product.model.js';
import slugify from '../../utils/slugify.js';
import toFormErrors from '../../utils/toFormErrors.js';
import createHttpError from '../../utils/createHttpError.js';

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
});

// GET /admin/products
export const index = async (req, res) => {
    const products = await Product.find()
        .populate('category', 'name') // chỉ lấy trường name của danh mục
        .sort({createdAt: -1});
    res.render('admin/products/index', {
        title: 'Quản lý sản phẩm',
        products,
        message: MESSAGES[req.query.status] ?? null,
    });
};

// GET /admin/products/create
export const create = (req, res) => {
    res.render('admin/products/create', {title: 'Thêm sản phẩm', values: {}, errors: {}});
};

// POST /admin/products
export const store = async (req, res) => {
    const data = pickProduct(req.body);
    try {
        // Schema kiểm tra dữ liệu: create() tự chạy validation trước khi ghi
        await Product.create({...data, slug: slugify(String(data.name ?? ''))});
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err; // lỗi khác (mất kết nối...) → errorHandler
        return res.status(422).render('admin/products/create', {
            title: 'Thêm sản phẩm',
            values: req.body,
            errors,
        });
    }
    res.redirect(303, '/admin/products?status=created');
};

// GET /admin/products/:id/edit
export const edit = async (req, res, next) => {
    const product = await Product.findById(req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.render('admin/products/edit', {
        title: 'Sửa sản phẩm',
        product,
        values: product,
        errors: {},
    });
};

// PUT /admin/products/:id
export const update = async (req, res, next) => {
    const product = await Product.findById(req.id);
    if (!product) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    const data = pickProduct(req.body);
    try {
        // set() + save(): kiểm tra TOÀN BỘ document theo Schema, giống như khi tạo mới
        product.set({...data, slug: slugify(String(data.name ?? ''))});
        await product.save();
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('admin/products/edit', {
            title: 'Sửa sản phẩm',
            product,
            values: req.body,
            errors,
        });
    }
    res.redirect(303, '/admin/products?status=updated');
};

// DELETE /admin/products/:id
export const destroy = async (req, res, next) => {
    // Trả về document vừa xóa, hoặc null nếu không tìm thấy
    const deleted = await Product.findByIdAndDelete(req.id);
    if (!deleted) {
        return next(createHttpError(404, 'Không tìm thấy sản phẩm'));
    }
    res.redirect(303, '/admin/products?status=deleted');
};
