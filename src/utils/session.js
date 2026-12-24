// express-session dùng callback → bọc thành Promise để dùng với async/await

export const saveSession = (req) => new Promise((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
});

// Đăng nhập: tạo session MỚI (ID mới) rồi mới ghi userId → chống Session Fixation
export const startSession = async (req, user) => {
    await new Promise((resolve, reject) => {
        req.session.regenerate((err) => (err ? reject(err) : resolve()));
    });
    req.session.userId = user.id;
    req.session.loginAt = Date.now(); // để so với user.passwordChangedAt
    await saveSession(req);
};

// Đăng xuất: xóa session trong database
export const endSession = (req) => new Promise((resolve, reject) => {
    req.session.destroy((err) => (err ? reject(err) : resolve()));
});
