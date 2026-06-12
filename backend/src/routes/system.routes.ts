import { Router } from 'express';
import { backupDatabase, restoreDatabase } from '../controllers/system.controller';
import { authenticate, requireAdmin } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate, requireAdmin);

router.post('/backup', backupDatabase);
router.post('/restore', upload.single('backup'), restoreDatabase);

export default router;
