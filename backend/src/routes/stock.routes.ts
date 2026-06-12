import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import {
  getStockEntries, getStockEntryById, createStockEntry,
  updateStockEntry, deleteStockEntry, exportStock,
} from '../controllers/stock.controller';

const router = Router();
router.use(authenticate);

router.get('/', getStockEntries);
router.get('/export', exportStock);
router.get('/:id', getStockEntryById);
router.post('/', createStockEntry);
router.put('/:id', updateStockEntry);
router.delete('/:id', deleteStockEntry);

export default router;
