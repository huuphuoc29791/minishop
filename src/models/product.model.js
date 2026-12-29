import {Schema, model} from 'mongoose';
// Import để Model 'Category' được đăng ký trước khi populate hoặc kiểm tra tồn tại
import Category from './category.model.js';
import slugify from '../utils/slugify.js';

// Embedded Schema: thông số kỹ thuật nằm NGAY TRONG document sản phẩm
const specSchema = new Schema(
    {
        label: {type: String, required: [true, 'Thiếu tên thông số'], trim: true},
        value: {type: String, required: [true, 'Thiếu giá trị thông số'], trim: true},
    },
    {_id: false}, // không cần _id riêng cho từng thông số
);

const productSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Vui lòng nhập tên sản phẩm'],
            trim: true,
            minlength: [2, 'Tên sản phẩm phải từ 2 đến 100 ký tự'],
            maxlength: [100, 'Tên sản phẩm phải từ 2 đến 100 ký tự'],
        },
        // slug do hook pre('validate') tự tạo từ name
        slug: {type: String, unique: true, lowercase: true, trim: true},
        price: {
            type: Number,
            cast: 'Giá phải là một số',
            required: [true, 'Vui lòng nhập giá'],
            min: [1, 'Giá phải lớn hơn 0'],
            // Custom Validator: hàm trả về true (hợp lệ) hoặc false (không hợp lệ)
            validate: {validator: Number.isInteger, message: 'Giá phải là số nguyên'},
        },
        stock: {
            type: Number,
            cast: 'Tồn kho phải là một số',
            required: [true, 'Vui lòng nhập tồn kho'],
            min: [0, 'Tồn kho không được âm'],
            validate: {validator: Number.isInteger, message: 'Tồn kho phải là số nguyên'},
        },
        // Reference: lưu _id của danh mục, ref cho biết đó là Model nào (để populate)
        category: {
            type: Schema.Types.ObjectId,
            ref: 'Category',
            cast: 'Vui lòng chọn danh mục hợp lệ',
            required: [true, 'Vui lòng chọn danh mục'],
            // Custom Validator bất đồng bộ: danh mục phải tồn tại trong database
            validate: {
                validator: async (id) => Boolean(await Category.exists({_id: id})),
                message: 'Danh mục không tồn tại',
            },
        },
        description: {
            type: String,
            trim: true,
            maxlength: [1000, 'Mô tả tối đa 1000 ký tự'],
            default: '',
        },
        isActive: {type: Boolean, default: true},
        specs: [specSchema], // mảng các subdocument
        // Đường dẫn ảnh, vd '/uploads/products/3f0c....jpg'. Ảnh đầu tiên là ảnh đại diện
        images: {
            type: [String],
            validate: {validator: (list) => list.length <= 5, message: 'Tối đa 5 ảnh'},
        },
    },
    {timestamps: true},
);

// Index cho các truy vấn thường gặp ở trang danh sách
productSchema.index({category: 1, price: 1});
// Trang danh sách và sản phẩm nổi bật: đang bán, mới nhất trước. Thứ tự trường phải
// khớp với sort({ createdAt: -1, _id: -1 }) thì MongoDB mới không phải sắp xếp lại
productSchema.index({isActive: 1, createdAt: -1, _id: -1});

// Hook: chạy trước khi kiểm tra dữ liệu (create, save, insertMany).
// Dùng function thường vì cần `this` là document
productSchema.pre('validate', function () {
    if (this.isModified('name')) {
        this.slug = slugify(this.name ?? '');
    }
});

// Virtual: thuộc tính tính ra từ trường khác, KHÔNG lưu trong MongoDB
productSchema.virtual('inStock').get(function () {
    return this.stock > 0;
});
productSchema.virtual('thumbnail').get(function () {
    return this.images[0] ?? '/images/no-image.svg';
});

const Product = model('Product', productSchema);

export default Product;
