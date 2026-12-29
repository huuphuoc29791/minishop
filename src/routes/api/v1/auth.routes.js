import cookieParser from 'cookie-parser';
import {Router} from 'express';
import * as authController from '../../../controllers/api/auth.controller.js';
import {loadTokenUser, requireApiAuth} from '../../../middlewares/apiAuth.js';
import {passwordLimiter, registerLimiter} from '../../../middlewares/rateLimit.js';
import requireJson from '../../../middlewares/requireJson.js';

const router = Router();

router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store'); // response chứa token, không được lưu tạm
    next();
});
router.use(cookieParser()); // → req.cookies

router.post('/register', registerLimiter, requireJson, authController.register);
router.post('/login', passwordLimiter, requireJson, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/logout-all', loadTokenUser, requireApiAuth, authController.logoutAll);
router.get('/me', loadTokenUser, requireApiAuth, authController.me);

export default router;
