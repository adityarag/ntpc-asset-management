import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from './auth';
import { AuditAction } from '@prisma/client';
import { logger } from '../utils/logger';

interface AuditOptions {
  action: AuditAction;
  module: string;
  recordId?: string;
  oldValues?: object;
  newValues?: object;
}

export const createAuditLog = async (
  req: AuthRequest,
  options: AuditOptions
): Promise<void> => {
  try {
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        username: req.user?.username || 'system',
        action: options.action,
        module: options.module,
        recordId: options.recordId,
        oldValues: options.oldValues as never,
        newValues: options.newValues as never,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      },
    });
  } catch (err) {
    logger.error('Failed to create audit log:', err);
  }
};

export const requestLogger = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  logger.info(`${req.method} ${req.originalUrl}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });
  next();
};
