import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';

export const getAuditLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  const { module, action, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {
    ...(module && { module }),
    ...(action && { action: action as never }),
  };
  const [data, total] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.auditLog.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};
