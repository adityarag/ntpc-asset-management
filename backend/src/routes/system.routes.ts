import { Router } from 'express';
import { backupDatabase, restoreDatabase, dbCheck } from '../controllers/system.controller';
import { authenticate, requireAdmin } from '../middlewares/auth';
import { upload } from '../utils/multer';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/db-check', dbCheck);
router.post('/backup', backupDatabase);
router.post('/restore', upload.single('backup'), restoreDatabase);

export default router;
