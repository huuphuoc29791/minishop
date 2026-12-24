import User from '../models/user.model.js';
import createHttpError from '../utils/createHttpError.js';

export const getUserById = async (id) => {
    const user = await User.findById(id);
    if (!user) throw createHttpError(404, 'Không tìm thấy người dùng');
    return user;
};

export const listUsers = () => User.find().sort({createdAt: -1, _id: -1}).lean();

// Khóa hoặc mở khóa. actorId: admin đang thao tác
export const setUserActive = async (id, isActive, actorId) => {
    // Quyền phụ thuộc vào ĐỐI TƯỢNG: admin khóa được người khác, không khóa được mình
    if (id === actorId) {
        throw createHttpError(409, 'Bạn không thể tự khóa tài khoản của mình');
    }
    const user = await getUserById(id);
    user.isActive = isActive;
    await user.save();
    return user;
};
