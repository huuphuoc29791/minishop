import {Schema, model} from 'mongoose';
import slugify from '../utils/slugify.js';

// Schema: mô tả cấu trúc và luật kiểm tra của MỘT document trong collection
const categorySchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Vui lòng nhập tên danh mục'],
            trim: true,
            minlength: [2, 'Tên danh mục phải từ 2 đến 50 ký tự'],
            maxlength: [50, 'Tên danh mục phải từ 2 đến 50 ký tự'],
        },
        // slug do hook tự tạo từ name; unique → MongoDB không cho 2 danh mục trùng slug
        slug: {type: String, unique: true, lowercase: true, trim: true},
        description: {
            type: String,
            trim: true,
            maxlength: [255, 'Mô tả tối đa 255 ký tự'],
            default: '',
        },
    },
    {timestamps: true}, // tự thêm createdAt, updatedAt
);

categorySchema.pre('validate', function () {
    if (this.isModified('name')) {
        this.slug = slugify(this.name ?? '');
    }
});

// Virtual populate: đếm sản phẩm có category bằng _id của danh mục này
categorySchema.virtual('productCount', {
    ref: 'Product',
    localField: '_id',
    foreignField: 'category',
    count: true, // chỉ lấy số lượng
});

// Model 'Category' ↔ collection 'categories' (Mongoose tự chuyển số nhiều, chữ thường)
const Category = model('Category', categorySchema);

export default Category;
