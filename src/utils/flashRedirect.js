import {saveSession} from './session.js';

// Ghi thông báo vào session rồi chuyển hướng. type: 'success', 'danger', 'warning'
const flashRedirect = async (req, res, url, text, type = 'success') => {
    req.session.flash = {type, text};
    await saveSession(req); // lưu xong mới chuyển hướng, để trang sau chắc chắn đọc được
    res.redirect(303, url);
};

export default flashRedirect;
