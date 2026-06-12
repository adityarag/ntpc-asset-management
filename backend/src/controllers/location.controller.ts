import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';

const locationSchema = z.object({
  name: z.string().min(1, 'Location name is required').max(100),
  description: z.string().optional(),
});

const subLocationSchema = z.object({
  name: z.string().min(1, 'Sub-location name is required').max(100),
  description: z.string().optional(),
});

export const getLocations = async (req: AuthRequest, res: Response): Promise<void> => {
  const locations = await prisma.location.findMany({
    where: { isActive: true },
    include: {
      subLocations: { where: { isActive: true }, orderBy: { name: 'asc' } },
      _count: { select: { employees: true, computers: true, printers: true } },
    },
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, data: locations });
};

export const getLocationById = async (req: AuthRequest, res: Response): Promise<void> => {
  const location = await prisma.location.findUnique({
    where: { id: req.params.id },
    include: { subLocations: { where: { isActive: true }, orderBy: { name: 'asc' } } },
  });
  if (!location) throw new AppError('Location not found', 404);
  res.json({ success: true, data: location });
};

export const createLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = locationSchema.parse(req.body);
  const location = await prisma.location.create({ data: body });
  await createAuditLog(req, { action: 'CREATE', module: 'LOCATION', recordId: location.id, newValues: body });
  res.status(201).json({ success: true, message: 'Location created successfully', data: location });
};

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = locationSchema.parse(req.body);
  const existing = await prisma.location.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Location not found', 404);
  const location = await prisma.location.update({ where: { id: req.params.id }, data: body });
  await createAuditLog(req, { action: 'UPDATE', module: 'LOCATION', recordId: location.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Location updated successfully', data: location });
};

export const deleteLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.location.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Location not found', 404);
  await prisma.location.update({ where: { id: req.params.id }, data: { isActive: false } });
  await createAuditLog(req, { action: 'DELETE', module: 'LOCATION', recordId: req.params.id });
  res.json({ success: true, message: 'Location deleted successfully' });
};

export const getSubLocations = async (req: AuthRequest, res: Response): Promise<void> => {
  const subLocations = await prisma.subLocation.findMany({
    where: { locationId: req.params.locationId, isActive: true },
    orderBy: { name: 'asc' },
  });
  res.json({ success: true, data: subLocations });
};

export const createSubLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = subLocationSchema.parse(req.body);
  const location = await prisma.location.findUnique({ where: { id: req.params.locationId } });
  if (!location) throw new AppError('Location not found', 404);
  const subLocation = await prisma.subLocation.create({
    data: { ...body, locationId: req.params.locationId },
  });
  await createAuditLog(req, { action: 'CREATE', module: 'SUBLOCATION', recordId: subLocation.id, newValues: body });
  res.status(201).json({ success: true, message: 'Sub-location created successfully', data: subLocation });
};

export const updateSubLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = subLocationSchema.parse(req.body);
  const existing = await prisma.subLocation.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Sub-location not found', 404);
  const subLocation = await prisma.subLocation.update({ where: { id: req.params.id }, data: body });
  await createAuditLog(req, { action: 'UPDATE', module: 'SUBLOCATION', recordId: subLocation.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Sub-location updated successfully', data: subLocation });
};

export const deleteSubLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.subLocation.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError('Sub-location not found', 404);
  await prisma.subLocation.update({ where: { id: req.params.id }, data: { isActive: false } });
  await createAuditLog(req, { action: 'DELETE', module: 'SUBLOCATION', recordId: req.params.id });
  res.json({ success: true, message: 'Sub-location deleted successfully' });
};
