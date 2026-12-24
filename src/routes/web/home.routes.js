import {Router} from 'express';
import * as homeController from '../../controllers/web/home.controller.js';

const router = Router();

router.get('/', homeController.index);
router.get('/about', homeController.about);
router.get('/contact', homeController.contact);

export default router;
