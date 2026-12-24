import * as userService from '../../services/user.service.js';
import flashRedirect from '../../utils/flashRedirect.js';

// GET /admin/users
export const index = async (req, res) => {
    res.render('admin/users/index', {
        title: 'Quản lý người dùng',
        users: await userService.listUsers(),
    });
};

// PUT /admin/users/:id/status   (isActive=true | false)
export const updateStatus = async (req, res) => {
    const isActive = req.body?.isActive === 'true';
    try {
        const user = await userService.setUserActive(req.id, isActive, req.user.id);
        const text = `${isActive ? 'Đã mở khóa' : 'Đã khóa'} tài khoản ${user.email}`;
        await flashRedirect(req, res, '/admin/users', text);
    } catch (err) {
        if (err.status !== 409) throw err;
        await flashRedirect(req, res, '/admin/users', err.message, 'danger');
    }
};
