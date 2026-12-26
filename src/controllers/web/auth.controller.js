import * as authService from '../../services/auth.service.js';
import {SESSION_COOKIE} from '../../config/session.js';
import flashRedirect from '../../utils/flashRedirect.js';
import {endSession, startSession} from '../../utils/session.js';
import toFormErrors from '../../utils/toFormErrors.js';
import toText from '../../utils/toText.js';

// Allowlist: không có role, nên gửi thêm role=admin cũng vô ích
const pickRegister = (body = {}) => ({
    name: toText(body.name),
    email: toText(body.email),
    password: toText(body.password),
    confirmPassword: toText(body.confirmPassword),
});

// GET /register
export const showRegister = (req, res) => {
    res.render('auth/register', {title: 'Đăng ký', values: {}, errors: {}});
};

// POST /register
export const register = async (req, res) => {
    const data = pickRegister(req.body);
    let user;
    try {
        user = await authService.register(data);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('auth/register', {
            title: 'Đăng ký',
            values: {name: data.name, email: data.email}, // KHÔNG trả lại mật khẩu
            errors,
        });
    }
    await startSession(req, user); // đăng ký xong thì đăng nhập luôn
    await flashRedirect(req, res, '/', `Đăng ký thành công. Chào mừng ${user.name}!`);
};

// GET /login
export const showLogin = (req, res) => {
    res.render('auth/login', {title: 'Đăng nhập', email: '', error: null});
};

// POST /login
export const login = async (req, res) => {
    const email = toText(req.body?.email);
    const password = toText(req.body?.password);
    let user;
    try {
        user = await authService.login(email, password);
    } catch (err) {
        if (![401, 403].includes(err.status)) throw err;
        return res.status(err.status).render('auth/login', {
            title: 'Đăng nhập', email, error: err.message,
        });
    }
    // Lấy returnTo TRƯỚC khi startSession tạo session mới (dữ liệu cũ sẽ mất)
    const homeUrl = user.role === 'admin' ? '/admin' : '/';
    const url = req.session.returnTo ?? homeUrl;
    await startSession(req, user);
    await flashRedirect(req, res, url, `Xin chào ${user.name}!`);
};

// POST /logout
export const logout = async (req, res) => {
    await endSession(req);
    res.clearCookie(SESSION_COOKIE); // xóa luôn cookie ở trình duyệt
    res.redirect(303, '/');
};

// GET /password
export const showChangePassword = (req, res) => {
    res.render('auth/password', {title: 'Đổi mật khẩu', errors: {}});
};

// PUT /password
export const changePassword = async (req, res) => {
    const data = {
        currentPassword: toText(req.body?.currentPassword),
        password: toText(req.body?.password),
        confirmPassword: toText(req.body?.confirmPassword),
    };
    let user;
    try {
        user = await authService.changePassword(req.user.id, data);
    } catch (err) {
        const errors = toFormErrors(err);
        if (!errors) throw err;
        return res.status(422).render('auth/password', {title: 'Đổi mật khẩu', errors});
    }
    // Tạo session mới cho thiết bị này; các thiết bị khác bị đăng xuất.
    // Session mới trống trơn nên phải mang giỏ hàng theo
    const {cart} = req.session;
    await startSession(req, user);
    req.session.cart = cart;
    await flashRedirect(req, res, `/users/${user.id}`, 'Đã đổi mật khẩu');
};
