// Flash Message: thông báo chỉ hiện MỘT lần. Đọc xong thì xóa khỏi session
const loadFlash = (req, res, next) => {
    res.locals.flash = req.session.flash ?? null;
    if (req.session.flash) delete req.session.flash;
    next();
};

export default loadFlash;
