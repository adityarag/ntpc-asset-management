import { Router } from 'express';
import {
  getComputers,
  getComputerById,
  createComputer,
  updateComputer,
  deleteComputer,
  importComputers,
  exportComputers,
} from '../controllers/computer.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getComputers);
router.get('/export', exportComputers);
router.get('/:id', getComputerById);
router.post('/', createComputer);
router.put('/:id', updateComputer);
router.delete('/:id', deleteComputer);
router.post('/import', upload.single('file'), importComputers);

export default router;
