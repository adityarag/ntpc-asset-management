import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { getAssetSummary } from '../controllers/assetReport.controller';

const router = Router();
router.use(authenticate);

router.get('/summary', getAssetSummary);

export default router;
