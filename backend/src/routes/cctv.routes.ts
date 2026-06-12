import { Router } from 'express';
import {
  getCctvDevices,
  getCctvDeviceById,
  createCctvDevice,
  updateCctvDevice,
  deleteCctvDevice,
  importCctvDevices,
  exportCctvDevices,
} from '../controllers/cctv.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getCctvDevices);
router.get('/export', exportCctvDevices);
router.get('/:id', getCctvDeviceById);
router.post('/', createCctvDevice);
router.put('/:id', updateCctvDevice);
router.delete('/:id', deleteCctvDevice);
router.post('/import', upload.single('file'), importCctvDevices);

export default router;
