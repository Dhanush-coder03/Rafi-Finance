import { Router } from 'express';
import {
  previewLoanCalculation,
  createLoan,
  getLoans,
  getLoanById,
  approveLoan,
  updateLoanStatus,
} from '../controllers/loanController';
import { authenticate } from '../middleware/authMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post('/preview', previewLoanCalculation);
router.post('/', logAudit('CREATE_LOAN', 'Loan'), createLoan);
router.get('/', getLoans);
router.get('/:id', getLoanById);
router.post('/:id/approve', logAudit('APPROVE_LOAN', 'Loan'), approveLoan);
router.patch('/:id/status', logAudit('UPDATE_LOAN_STATUS', 'Loan'), updateLoanStatus);

export default router;
