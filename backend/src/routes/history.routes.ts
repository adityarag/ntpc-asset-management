import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import { getAssetHistory } from '../controllers/history.controller';

const router = Router();
router.use(authenticate);

router.get('/asset/:assetType/:assetId', getAssetHistory);

export default router;
