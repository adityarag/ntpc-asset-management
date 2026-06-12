import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const upsSchema = z.object({
  upsRating: z.string().optional(),
  make: z.string().optional(),
  modelNumber: z.string().optional(),
  serialNumber: z.string().min(1, 'Serial number is required'),
  poNumber: z.string().optional(),
  poDate: z.string().optional().nullable(),
  warrantyStart: z.string().optional().nullable(),
  warrantyEnd: z.string().optional().nullable(),
  installationDate: z.string().optional().nullable(),
  assetNumber: z.string().optional().nullable(),
  ipAddress: z.string().optional(),
  locationId: z.string().optional().nullable(),
  subLocationId: z.string().optional().nullable(),
  status: z.enum(['AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED']).default('AVAILABLE'),
  remarks: z.string().optional(),
});

const toDate = (val?: string | null) => (val ? new Date(val) : null);

export const getUpsDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, locationId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isDeleted: false, ...(status && { status: status as never }), ...(locationId && { locationId }), ...(search && { OR: [{ serialNumber: { contains: search, mode: 'insensitive' as const } }, { make: { contains: search, mode: 'insensitive' as const } }, { modelNumber: { contains: search, mode: 'insensitive' as const } }] }) };
  const [data, total] = await Promise.all([
    prisma.upsDevice.findMany({ where, include: { location: { select: { name: true } }, subLocation: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.upsDevice.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getUpsDeviceById = async (req: AuthRequest, res: Response): Promise<void> => {
  const device = await prisma.upsDevice.findFirst({ where: { id: req.params.id, isDeleted: false }, include: { location: true, subLocation: true } });
  if (!device) throw new AppError('UPS device not found', 404);
  res.json({ success: true, data: device });
};

export const createUpsDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = upsSchema.parse(req.body);
  const device = await prisma.upsDevice.create({ data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'UPS', recordId: device.id, newValues: body });
  res.status(201).json({ success: true, message: 'UPS device added successfully', data: device });
};

export const updateUpsDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = upsSchema.parse(req.body);
  const existing = await prisma.upsDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('UPS device not found', 404);
  const device = await prisma.upsDevice.update({ where: { id: req.params.id }, data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'UPS', recordId: device.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'UPS device updated successfully', data: device });
};

export const deleteUpsDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.upsDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('UPS device not found', 404);
  await prisma.upsDevice.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'UPS', recordId: req.params.id });
  res.json({ success: true, message: 'UPS device deleted successfully' });
};

export const importUpsDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0; const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.upsDevice.create({ data: { serialNumber: String(row['Serial Number'] || ''), make: String(row['Make'] || ''), modelNumber: String(row['Model Number'] || ''), upsRating: String(row['UPS Rating'] || '') } as never });
      imported++;
    } catch (err) { errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`); }
  }
  res.json({ success: true, message: `${imported} UPS devices imported`, data: { imported, errors } });
};

export const exportUpsDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const devices = await prisma.upsDevice.findMany({ where: { isDeleted: false }, include: { location: true, subLocation: true }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('UPS Devices');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'UPS Rating', key: 'upsRating', width: 15 }, { header: 'Make', key: 'make', width: 20 }, { header: 'Model Number', key: 'modelNumber', width: 20 }, { header: 'Serial Number', key: 'serialNumber', width: 25 }, { header: 'Asset Number', key: 'assetNumber', width: 20 }, { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 }, { header: 'Remarks', key: 'remarks', width: 30 }];
  devices.forEach((d, i) => sheet.addRow({ sno: i + 1, upsRating: d.upsRating, make: d.make, modelNumber: d.modelNumber, serialNumber: d.serialNumber, assetNumber: d.assetNumber, status: d.status, location: d.location?.name, remarks: d.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=ups_devices.xlsx');
  await workbook.xlsx.write(res);
};
