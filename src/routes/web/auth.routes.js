import { Router } from 'express';
import * as authController from '../../controllers/web/auth.controller.js';

const router = Router();

router.get('/register', authController.showRegister);
router.post('/register', authController.register);
router.get('/login', authController.showLogin);
router.post('/login', authController.login);
router.post('/logout', authController.logout); // POST, không dùng GET

export default router;
