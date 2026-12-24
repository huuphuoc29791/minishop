import { Router } from 'express';
import * as userController from '../../controllers/web/user.controller.js';
import { requireAuth, requireSelfOrAdmin } from '../../middlewares/auth.js';
import validateId from '../../middlewares/validateId.js';

const router = Router();

router.get('/:id', requireAuth, validateId, requireSelfOrAdmin, userController.show);

export default router;
