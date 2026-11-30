import { Router } from 'express';
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  uploadCustomerDocument,
} from '../controllers/customerController';
import { authenticate } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', logAudit('CREATE_CUSTOMER', 'Customer'), createCustomer);
router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.put('/:id', logAudit('UPDATE_CUSTOMER', 'Customer'), updateCustomer);
router.delete('/:id', logAudit('DELETE_CUSTOMER', 'Customer'), deleteCustomer);
router.post(
  '/:id/documents',
  upload.single('document'),
  logAudit('UPLOAD_DOCUMENT', 'Customer'),
  uploadCustomerDocument
);

export default router;
