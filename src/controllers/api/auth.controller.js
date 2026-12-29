import {NODE_ENV} from '../../config/env.js';
import * as authService from '../../services/auth.service.js';
import * as tokenService from '../../services/token.service.js';
import {ACCESS_TOKEN_TTL} from '../../utils/accessToken.js';
import createHttpError from '../../utils/createHttpError.js';
import toUserJson from '../../utils/toUserJson.js';
import {parseLoginBody, parseRegisterBody} from '../../validators/auth.validator.js';

const REFRESH_COOKIE = 'minishop.refresh';
const COOKIE_OPTIONS = {
    httpOnly: true, // JavaScript không đọc được
    sameSite: 'strict', // website lạ không khiến trình duyệt gửi được cookie này
    secure: NODE_ENV === 'production',
    path: '/api/v1/auth', // chỉ gửi tới các endpoint xác thực
};

// Access Token nằm trong JSON, Refresh Token nằm trong cookie httpOnly
const sendTokens = (res, {user, accessToken, refreshToken, expiresAt}) => {
    res.cookie(REFRESH_COOKIE, refreshToken, {...COOKIE_OPTIONS, expires: expiresAt});
    res.json({
        data: {accessToken, expiresIn: ACCESS_TOKEN_TTL, user: toUserJson(user)},
    });
};

// POST /api/v1/auth/register
export const register = async (req, res) => {
    const user = await authService.register(parseRegisterBody(req.body));
    res.status(201).json({data: toUserJson(user)});
};

// POST /api/v1/auth/login
export const login = async (req, res) => {
    const {email, password} = parseLoginBody(req.body);
    const user = await authService.login(email, password);
    sendTokens(res, await tokenService.issueTokens(user));
};

// POST /api/v1/auth/refresh
export const refresh = async (req, res) => {
    const token = req.cookies[REFRESH_COOKIE];
    if (!token) throw createHttpError(401, 'Bạn cần đăng nhập');
    try {
        sendTokens(res, await tokenService.rotateTokens(token));
    } catch (err) {
        if (err.status === 401) res.clearCookie(REFRESH_COOKIE, COOKIE_OPTIONS);
        throw err;
    }
};

// POST /api/v1/auth/logout
export const logout = async (req, res) => {
    const token = req.cookies[REFRESH_COOKIE];
    if (token) await tokenService.revokeToken(token);
    res.clearCookie(REFRESH_COOKIE, COOKIE_OPTIONS);
    res.status(204).end();
};

// POST /api/v1/auth/logout-all
export const logoutAll = async (req, res) => {
    await tokenService.revokeAllTokens(req.user.id);
    res.clearCookie(REFRESH_COOKIE, COOKIE_OPTIONS);
    res.status(204).end();
};

// GET /api/v1/auth/me
export const me = (req, res) => {
    res.json({data: toUserJson(req.user)});
};
