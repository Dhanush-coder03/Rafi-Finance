import { Router } from 'express';
import { getProfitLossStatement } from '../controllers/profitLossController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getProfitLossStatement);

export default router;
