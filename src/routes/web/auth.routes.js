import {Router} from 'express';
import * as authController from '../../controllers/web/auth.controller.js';
import {requireAuth, requireGuest} from '../../middlewares/auth.js';
import {passwordLimiter, registerLimiter} from '../../middlewares/rateLimit.js';

const router = Router();

router.get('/register', requireGuest, authController.showRegister);
router.post('/register', requireGuest, registerLimiter, authController.register);
router.get('/login', requireGuest, authController.showLogin);
router.post('/login', requireGuest, passwordLimiter, authController.login);
router.post('/logout', authController.logout); // POST, không dùng GET
router.get('/password', requireAuth, authController.showChangePassword);
router.put('/password', requireAuth, passwordLimiter, authController.changePassword);

export default router;
