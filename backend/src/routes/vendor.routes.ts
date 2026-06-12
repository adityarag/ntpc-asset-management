import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { getVendors, createVendor, updateVendor, deleteVendor } from '../controllers/vendor.controller';

const router = Router();
router.use(authenticate);

router.get('/', getVendors);
router.post('/', createVendor);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);

export default router;
