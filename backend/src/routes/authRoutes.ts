import { Router } from 'express';
import { login, getMe, changePassword, logout } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticate, getMe);
router.post('/change-password', authenticate, logAudit('CHANGE_PASSWORD', 'Admin'), changePassword);

export default router;
