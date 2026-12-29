import User from '../models/user.model.js';
import createFormError from '../utils/createFormError.js';
import createHttpError from '../utils/createHttpError.js';
import toFormErrors from '../utils/toFormErrors.js';
import {DUMMY_HASH, hashPassword, verifyPassword} from '../utils/password.js';
import {validateNewPassword} from '../validators/password.validator.js';
import {revokeAllTokens} from './token.service.js';

// Đăng ký. KHÔNG nhận role: tài khoản mới luôn là customer (default trong Schema)
export const register = async ({name, email, password, confirmPassword}) => {
    const user = new User({name, email});

    // Gom lỗi mật khẩu và lỗi của Schema (name, email) để báo cùng lúc trên form
    const errors = validateNewPassword(password, confirmPassword);
    try {
        await user.validate({pathsToSkip: ['passwordHash']}); // chưa có hash
    } catch (err) {
        Object.assign(errors, toFormErrors(err));
    }
    if (!errors.email && await User.exists({email: user.email})) {
        errors.email = 'Email này đã được đăng ký';
    }
    if (Object.keys(errors).length > 0) throw createFormError(errors);

    // Băm mật khẩu tốn thời gian → chỉ làm khi mọi thứ đã hợp lệ
    user.passwordHash = await hashPassword(password);
    await user.save();
    return user;
};

// Kiểm tra email + mật khẩu. Đúng: trả về user. Sai: ném lỗi 401 hoặc 403
export const login = async (email, password) => {
    const user = await User.findOne({email: email.trim().toLowerCase()})
        .select('+passwordHash'); // trường select: false phải yêu cầu rõ

    // Email không tồn tại vẫn so sánh với hash giả, để thời gian phản hồi như nhau:
    // kẻ tấn công không đo được email nào đã đăng ký
    const isMatch = await verifyPassword(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !isMatch) {
        throw createHttpError(401, 'Email hoặc mật khẩu không đúng');
    }
    if (!user.isActive) {
        throw createHttpError(403, 'Tài khoản đã bị khóa, vui lòng liên hệ cửa hàng');
    }
    return user;
};

// Đổi mật khẩu: phải biết mật khẩu hiện tại, đề phòng người khác mượn máy đang đăng nhập
export const changePassword = async (userId, data) => {
    const {currentPassword, password, confirmPassword} = data;
    const user = await User.findById(userId).select('+passwordHash');

    const errors = validateNewPassword(password, confirmPassword);
    if (!await verifyPassword(currentPassword, user.passwordHash)) {
        errors.currentPassword = 'Mật khẩu hiện tại không đúng';
    }
    if (Object.keys(errors).length > 0) throw createFormError(errors);

    user.passwordHash = await hashPassword(password);
    user.passwordChangedAt = new Date();
    await user.save();
    await revokeAllTokens(user.id); // các ứng dụng dùng API phải đăng nhập lại
    return user;
};
