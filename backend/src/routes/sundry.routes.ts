import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import {
  getSundryPurchases, getSundryPurchaseById, createSundryPurchase,
  updateSundryPurchase, deleteSundryPurchase, exportSundry,
} from '../controllers/sundry.controller';

const router = Router();
router.use(authenticate);

router.get('/', getSundryPurchases);
router.get('/export', exportSundry);
router.get('/:id', getSundryPurchaseById);
router.post('/', createSundryPurchase);
router.put('/:id', updateSundryPurchase);
router.delete('/:id', deleteSundryPurchase);

export default router;
