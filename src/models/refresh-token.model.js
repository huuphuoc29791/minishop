import {Schema, model} from 'mongoose';

// Mỗi document là MỘT lần đăng nhập trên một thiết bị.
// Chỉ lưu hash: database bị lộ thì kẻ tấn công cũng không có token để dùng
const refreshTokenSchema = new Schema(
    {
        userId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
        tokenHash: {type: String, required: true, unique: true}, // token đang dùng được
        // Các token đã đổi, giữ lại để phát hiện có người dùng lại
        usedHashes: {type: [String], index: true},
        expiresAt: {type: Date, required: true},
    },
    {timestamps: true},
);

// TTL Index: MongoDB tự xóa document khi tới thời điểm expiresAt
refreshTokenSchema.index({expiresAt: 1}, {expireAfterSeconds: 0});

const RefreshToken = model('RefreshToken', refreshTokenSchema);

export default RefreshToken;
