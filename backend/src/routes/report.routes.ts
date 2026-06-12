import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import {
  generateAssetReport, generateEmployeeReport, generateLocationReport,
  generateWarrantyReport, generateStockReport, generateDisposedReport,
  generateIssueReport,
} from '../controllers/report.controller';

const router = Router();
router.use(authenticate);

router.get('/assets', generateAssetReport);
router.get('/employees', generateEmployeeReport);
router.get('/location', generateLocationReport);
router.get('/warranty', generateWarrantyReport);
router.get('/stock', generateStockReport);
router.get('/disposed', generateDisposedReport);
router.get('/issues', generateIssueReport);

export default router;
