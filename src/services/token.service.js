import {createHash, randomBytes} from 'node:crypto';
import RefreshToken from '../models/refresh-token.model.js';
import User from '../models/user.model.js';
import {signAccessToken} from '../utils/accessToken.js';
import createHttpError from '../utils/createHttpError.js';

const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60 * 1000; // 7 ngày, mili giây

const createToken = () => randomBytes(32).toString('base64url');

// Token là 32 byte ngẫu nhiên, không thể đoán → SHA-256 là đủ, không cần bcrypt
const hashToken = (token) => createHash('sha256').update(token).digest('hex');

// Đăng nhập: tạo một cặp token mới
export const issueTokens = async (user) => {
    const refreshToken = createToken();
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL);
    await RefreshToken.create({
        userId: user._id, tokenHash: hashToken(refreshToken), expiresAt,
    });
    return {user, accessToken: signAccessToken(user), refreshToken, expiresAt};
};

// Rotation: đổi Refresh Token cũ lấy một cặp token mới
export const rotateTokens = async (oldToken) => {
    const oldHash = hashToken(oldToken);
    const refreshToken = createToken();

    // Kiểm tra và đổi trong MỘT lệnh: hai request cùng lúc thì chỉ một thành công
    const login = await RefreshToken.findOneAndUpdate(
        {tokenHash: oldHash, expiresAt: {$gt: new Date()}},
        {$set: {tokenHash: hashToken(refreshToken)}, $push: {usedHashes: oldHash}},
    );
    if (!login) {
        // Token đã đổi mà còn được gửi lại → có thể đã bị đánh cắp → hủy lần đăng nhập đó
        await RefreshToken.deleteOne({usedHashes: oldHash});
        throw createHttpError(401, 'Phiên đăng nhập đã hết hạn', 'INVALID_REFRESH_TOKEN');
    }

    const user = await User.findById(login.userId);
    if (!user?.isActive) {
        await login.deleteOne();
        throw createHttpError(401, 'Phiên đăng nhập đã hết hạn', 'INVALID_REFRESH_TOKEN');
    }
    // expiresAt giữ nguyên: sau 7 ngày phải đăng nhập lại, dù dùng liên tục
    return {
        user, accessToken: signAccessToken(user), refreshToken, expiresAt: login.expiresAt,
    };
};

// Đăng xuất một thiết bị. Không tìm thấy cũng không báo lỗi: đằng nào cũng đã đăng xuất
export const revokeToken = async (token) => {
    const hash = hashToken(token);
    await RefreshToken.deleteOne({$or: [{tokenHash: hash}, {usedHashes: hash}]});
};

// Đăng xuất mọi thiết bị
export const revokeAllTokens = (userId) => RefreshToken.deleteMany({userId});
