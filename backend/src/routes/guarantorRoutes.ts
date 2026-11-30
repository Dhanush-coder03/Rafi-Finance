import { Router } from 'express';
import {
  createGuarantor,
  getGuarantors,
  getGuarantorById,
  updateGuarantor,
  deleteGuarantor,
  uploadGuarantorDocument,
} from '../controllers/guarantorController';
import { authenticate } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';
import { logAudit } from '../middleware/auditMiddleware';

const router = Router();

router.use(authenticate);

router.post('/', logAudit('CREATE_GUARANTOR', 'Guarantor'), createGuarantor);
router.get('/', getGuarantors);
router.get('/:id', getGuarantorById);
router.put('/:id', logAudit('UPDATE_GUARANTOR', 'Guarantor'), updateGuarantor);
router.delete('/:id', logAudit('DELETE_GUARANTOR', 'Guarantor'), deleteGuarantor);
router.post(
  '/:id/documents',
  upload.single('document'),
  logAudit('UPLOAD_DOCUMENT', 'Guarantor'),
  uploadGuarantorDocument
);

export default router;
