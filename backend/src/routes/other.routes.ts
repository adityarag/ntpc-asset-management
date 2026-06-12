import { Router } from 'express';
import {
  getOtherComponents,
  getOtherComponentById,
  createOtherComponent,
  updateOtherComponent,
  deleteOtherComponent,
  importOtherComponents,
  exportOtherComponents,
} from '../controllers/other.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getOtherComponents);
router.get('/export', exportOtherComponents);
router.get('/:id', getOtherComponentById);
router.post('/', createOtherComponent);
router.put('/:id', updateOtherComponent);
router.delete('/:id', deleteOtherComponent);
router.post('/import', upload.single('file'), importOtherComponents);

export default router;
