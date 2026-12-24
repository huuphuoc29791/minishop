import {Schema, model} from 'mongoose';

export const ROLES = ['customer', 'admin'];

const userSchema = new Schema(
    {
        name: {
            type: String,
            required: [true, 'Vui lòng nhập họ tên'],
            trim: true,
            minlength: [2, 'Họ tên phải từ 2 đến 50 ký tự'],
            maxlength: [50, 'Họ tên phải từ 2 đến 50 ký tự'],
        },
        email: {
            type: String,
            required: [true, 'Vui lòng nhập email'],
            unique: true, // tạo unique index: hai tài khoản không thể trùng email
            lowercase: true,
            trim: true,
            maxlength: [254, 'Email tối đa 254 ký tự'],
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email không hợp lệ'],
        },
        // Chỉ lưu HASH, không bao giờ lưu mật khẩu.
        // select: false → các truy vấn không trả về trường này, trừ khi yêu cầu rõ
        passwordHash: {type: String, required: true, select: false},
        // Session đăng nhập trước thời điểm này không còn hiệu lực
        passwordChangedAt: {type: Date, default: null},
        role: {type: String, enum: ROLES, default: 'customer'},
        isActive: {type: Boolean, default: true}, // false: tài khoản bị khóa
    },
    {timestamps: true},
);

const User = model('User', userSchema);

export default User;
