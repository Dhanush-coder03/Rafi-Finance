import { Router } from 'express';
import {
  createExpense,
  getExpenses,
  getExpenseSummary,
  deleteExpense,
  updateExpense,
} from '../controllers/expenseController';
import { authenticate } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  upload.single('supportingDocument'),
  logAudit('CREATE_EXPENSE', 'Expense'),
  createExpense
);
router.get('/', getExpenses);
router.get('/summary', getExpenseSummary);
router.put('/:id', logAudit('UPDATE_EXPENSE', 'Expense'), updateExpense);
router.delete('/:id', logAudit('DELETE_EXPENSE', 'Expense'), deleteExpense);

export default router;
