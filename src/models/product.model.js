import {Schema, model} from 'mongoose';
// Import để Model 'Category' được đăng ký trước khi populate hoặc kiểm tra tồn tại
import Category from './category.model.js';

// Embedded Schema: thông số kỹ thuật nằm NGAY TRONG document sản phẩm
const specSchema = new Schema(
    {
        label: {type: String, required: true, trim: true}, // vd: 'RAM'
        value: {type: String, required: true, trim: true}, // vd: '16GB'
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
    },
    {timestamps: true},
);

const Product = model('Product', productSchema);

export default Product;
