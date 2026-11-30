import { Router } from 'express';
import {
  getDashboardSummary,
  getDashboardCharts,
} from '../controllers/dashboardController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/summary', getDashboardSummary);
router.get('/charts', getDashboardCharts);

export default router;
