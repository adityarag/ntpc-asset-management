import { Router } from 'express';
import { authenticate } from '../middlewares/auth';
import {
  issueAsset, returnAsset, transferAsset,
  getIssues, getIssueHistory,
} from '../controllers/issue.controller';

const router = Router();

router.use(authenticate);

router.get('/', getIssues);
router.post('/issue', issueAsset);
router.post('/return', returnAsset);
router.post('/transfer', transferAsset);
router.get('/history/:assetType/:assetId', getIssueHistory);

export default router;
