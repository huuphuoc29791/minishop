import User from '../models/user.model.js';
import createHttpError from '../utils/createHttpError.js';

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) throw createHttpError(404, 'Không tìm thấy người dùng');
  return user;
};
