import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { config } from '../config';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { AuthRequest } from '../middlewares/auth';
import { z } from 'zod';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const login = async (req: Request, res: Response): Promise<void> => {
  const body = loginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { username: body.username } });

  if (!user || !user.isActive) {
    throw new AppError('Invalid username or password.', 401);
  }

  const isValidPassword = await bcrypt.compare(body.password, user.password);
  if (!isValidPassword) {
    throw new AppError('Invalid username or password.', 401);
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
  );

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      username: user.username,
      action: 'LOGIN',
      module: 'AUTH',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
    },
  });

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      token,
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role,
      },
    },
  });
};

export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
  await createAuditLog(req, { action: 'LOGOUT', module: 'AUTH' });
  res.json({ success: true, message: 'Logged out successfully' });
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, username: true, fullName: true, role: true, lastLoginAt: true },
  });

  if (!user) throw new AppError('User not found', 404);

  res.json({ success: true, data: user });
};
