import jwt from 'jsonwebtoken';
import {JWT_SECRET} from '../config/env.js';
import createHttpError from './createHttpError.js';

export const ACCESS_TOKEN_TTL = 15 * 60; // giây

const ALGORITHM = 'HS256';
const ISSUER = 'minishop'; // ai phát hành
const AUDIENCE = 'minishop-api'; // dành cho ai

// Payload ai cũng đọc được → chỉ chứa id người dùng, không chứa thông tin riêng tư
export const signAccessToken = (user) => jwt.sign({}, JWT_SECRET, {
    algorithm: ALGORITHM,
    subject: user.id, // → payload.sub
    issuer: ISSUER,
    audience: AUDIENCE,
    expiresIn: ACCESS_TOKEN_TTL, // → payload.exp
});

// Token đúng: trả về payload. Token sai hoặc hết hạn: ném lỗi 401
export const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET, {
            algorithms: [ALGORITHM], // KHÔNG tin trường alg ghi trong token
            issuer: ISSUER,
            audience: AUDIENCE,
        });
    } catch (err) {
        throw err.name === 'TokenExpiredError'
            ? createHttpError(401, 'Access Token đã hết hạn', 'TOKEN_EXPIRED')
            : createHttpError(401, 'Access Token không hợp lệ', 'INVALID_TOKEN');
    }
};
