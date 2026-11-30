import { Router } from 'express';
import {
  addCapitalTransaction,
  getCapitalSummary,
  getCapitalLedger,
} from '../controllers/capitalController';
import { authenticate } from '../middleware/authMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', logAudit('ADD_CAPITAL_TRANSACTION', 'Capital'), addCapitalTransaction);
router.get('/summary', getCapitalSummary);
router.get('/ledger', getCapitalLedger);

export default router;
