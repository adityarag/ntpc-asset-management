import { Router } from 'express';
import {
  getNetworkDevices,
  getNetworkDeviceById,
  createNetworkDevice,
  updateNetworkDevice,
  deleteNetworkDevice,
  importNetworkDevices,
  exportNetworkDevices,
} from '../controllers/network.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getNetworkDevices);
router.get('/export', exportNetworkDevices);
router.get('/:id', getNetworkDeviceById);
router.post('/', createNetworkDevice);
router.put('/:id', updateNetworkDevice);
router.delete('/:id', deleteNetworkDevice);
router.post('/import', upload.single('file'), importNetworkDevices);

export default router;
