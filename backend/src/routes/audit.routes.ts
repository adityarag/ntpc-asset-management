import { Router } from 'express';
import { authenticate, requireAdmin } from '../middlewares/auth';
import { getAuditLogs } from '../controllers/audit.controller';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/', getAuditLogs);

export default router;
