import { Router } from 'express';
import {
  getPenalties,
  getPenaltySummary,
  scanAndGeneratePenalties,
  waivePenalty,
} from '../controllers/penaltyController';
import { authenticate } from '../middleware/authMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.get('/', getPenalties);
router.get('/summary', getPenaltySummary);
router.post('/scan', logAudit('SCAN_PENALTIES', 'Penalty'), scanAndGeneratePenalties);
router.post('/:id/waive', logAudit('WAIVE_PENALTY', 'Penalty'), waivePenalty);

export default router;
