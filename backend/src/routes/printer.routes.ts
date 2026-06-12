import { Router } from 'express';
import {
  getPrinters,
  getPrinterById,
  createPrinter,
  updatePrinter,
  deletePrinter,
  importPrinters,
  exportPrinters,
} from '../controllers/printer.controller';
import { authenticate } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate);

router.get('/', getPrinters);
router.get('/export', exportPrinters);
router.get('/:id', getPrinterById);
router.post('/', createPrinter);
router.put('/:id', updatePrinter);
router.delete('/:id', deletePrinter);
router.post('/import', upload.single('file'), importPrinters);

export default router;
