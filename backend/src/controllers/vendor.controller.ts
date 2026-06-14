import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { z } from 'zod';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';

const vendorSchema = z.object({
  name: z.string().min(1, 'Vendor name is required'),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
});

export const getVendors = async (_req: AuthRequest, res: Response): Promise<void> => {
  const vendors = await prisma.vendor.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });
  res.json({ success: true, data: vendors });
};

export const createVendor = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = vendorSchema.parse(req.body);
  const vendor = await prisma.vendor.create({ data: body });
  await createAuditLog(req, { action: 'CREATE', module: 'VENDOR', recordId: vendor.id, newValues: body });
  res.status(201).json({ success: true, message: 'Vendor created successfully', data: vendor });
};

export const updateVendor = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = vendorSchema.parse(req.body);
  const existing = await prisma.vendor.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Vendor not found', 404);
  const vendor = await prisma.vendor.update({ where: { id: req.params.id }, data: body });
  await createAuditLog(req, { action: 'UPDATE', module: 'VENDOR', recordId: vendor.id });
  res.json({ success: true, message: 'Vendor updated successfully', data: vendor });
};

export const deleteVendor = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.vendor.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Vendor not found', 404);
  await prisma.vendor.update({ where: { id: req.params.id }, data: { isActive: false } });
  res.json({ success: true, message: 'Vendor deleted successfully' });
};
