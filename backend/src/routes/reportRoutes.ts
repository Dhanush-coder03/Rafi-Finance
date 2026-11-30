import { Router } from 'express';
import { getReportData } from '../controllers/reportController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/:type', getReportData);

export default router;
