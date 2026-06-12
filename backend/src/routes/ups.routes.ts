import { Router } from 'express';
import {
  getUpsDevices,
  getUpsDeviceById,
  createUpsDevice,
  updateUpsDevice,
  deleteUpsDevice,
  importUpsDevices,
  exportUpsDevices,
} from '../controllers/ups.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getUpsDevices);
router.get('/export', exportUpsDevices);
router.get('/:id', getUpsDeviceById);
router.post('/', createUpsDevice);
router.put('/:id', updateUpsDevice);
router.delete('/:id', deleteUpsDevice);
router.post('/import', upload.single('file'), importUpsDevices);

export default router;
