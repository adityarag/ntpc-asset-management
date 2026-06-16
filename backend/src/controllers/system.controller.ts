import { Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { execFile } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execFileAsync = promisify(execFile);
import { prisma } from '../config/database';

export const dbCheck = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const count = await prisma.computer.count();
    const dbUrl = process.env.DATABASE_URL || 'Not Set';
    const cleanUrl = dbUrl.replace(/:[^:@]+@/, ':****@');
    res.json({
      success: true,
      message: 'Database is connected and persistent.',
      databaseUrl: cleanUrl,
      computersCount: count
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Database check failed', error: String(err) });
  }
};

export const backupDatabase = async (_req: AuthRequest, res: Response): Promise<void> => {
  const backupDir = path.join(process.cwd(), 'backups');
  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });
  const filename = `ntpc_backup_${new Date().toISOString().replace(/[:.]/g, '-')}.sql`;
  const filepath = path.join(backupDir, filename);
  const dbUrl = process.env.DATABASE_URL || '';
  const match = dbUrl.match(/postgresql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
  if (!match) {
    res.status(500).json({ success: false, message: 'Could not parse DATABASE_URL for backup.' });
    return;
  }
  const [, user, password, host, port, dbname] = match;
  try {
    await execFileAsync('pg_dump', ['-h', host, '-p', port, '-U', user, '-d', dbname, '-f', filepath], { env: { ...process.env, PGPASSWORD: password } });
    res.download(filepath, filename);
  } catch (err) {
    res.status(500).json({ success: false, message: 'Backup failed. Make sure pg_dump is installed and in PATH.', error: (err as Error).message });
  }
};

export const restoreDatabase = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) { res.status(400).json({ success: false, message: 'No backup file uploaded' }); return; }
  res.json({ success: true, message: 'Restore functionality requires manual execution of pg_restore. File received.' });
};
