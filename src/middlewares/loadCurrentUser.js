import User from '../models/user.model.js';

// Chạy ở MỌI request: session có userId thì nạp người dùng vào req.user.
// Đọc lại từ database mỗi lần → khóa tài khoản, đổi vai trò có hiệu lực ngay
const loadCurrentUser = async (req, res, next) => {
  req.user = null;
  if (req.session.userId) {
    const user = await User.findById(req.session.userId);
    if (user?.isActive) {
      req.user = user;
    } else {
      delete req.session.userId; // tài khoản đã bị xóa hoặc bị khóa
    }
  }
  res.locals.currentUser = req.user; // để header.ejs hiện đúng menu
  next();
};

export default loadCurrentUser;
