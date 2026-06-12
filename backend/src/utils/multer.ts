import multer from 'multer';
import path from 'path';
import { config } from '../config';
import { AppError } from '../middlewares/errorHandler';

const storage = multer.memoryStorage();

export const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv',
      'application/octet-stream',
    ];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedMimes.includes(file.mimetype) || ['.xlsx', '.xls', '.csv', '.sql'].includes(ext)) {
      cb(null, true);
    } else {
      cb(new AppError('Only Excel, CSV, and SQL files are allowed.', 400));
    }
  },
});
