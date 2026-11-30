import { Router } from 'express';
import {
  collectPayment,
  getPayments,
  getPaymentById,
  reversePayment,
} from '../controllers/paymentController';
import { authenticate } from '../middleware/authMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', logAudit('COLLECT_PAYMENT', 'Payment'), collectPayment);
router.get('/', getPayments);
router.get('/:id', getPaymentById);
router.post('/:id/reverse', logAudit('REVERSE_PAYMENT', 'Payment'), reversePayment);

export default router;
