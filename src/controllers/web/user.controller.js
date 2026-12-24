import * as userService from '../../services/user.service.js';

// GET /users/:id
export const show = async (req, res) => {
    const profile = await userService.getUserById(req.id);
    res.render('users/show', {title: 'Hồ sơ tài khoản', profile});
};
