import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const cctvSchema = z.object({
  cctvType: z.enum(['IP_CAMERA', 'ANALOG_CAMERA', 'PTZ_CAMERA', 'DOME_CAMERA', 'BULLET_CAMERA', 'DVR', 'NVR', 'OTHER']).default('IP_CAMERA'),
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

export const getCctvDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, locationId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isDeleted: false, ...(status && { status: status as never }), ...(locationId && { locationId }), ...(search && { OR: [{ serialNumber: { contains: search, mode: 'insensitive' as const } }, { make: { contains: search, mode: 'insensitive' as const } }, { modelNumber: { contains: search, mode: 'insensitive' as const } }] }) };
  const [data, total] = await Promise.all([
    prisma.cctvDevice.findMany({ where, include: { location: { select: { name: true } }, subLocation: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.cctvDevice.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getCctvDeviceById = async (req: AuthRequest, res: Response): Promise<void> => {
  const device = await prisma.cctvDevice.findFirst({ where: { id: req.params.id, isDeleted: false }, include: { location: true, subLocation: true } });
  if (!device) throw new AppError('CCTV device not found', 404);
  res.json({ success: true, data: device });
};

export const createCctvDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = cctvSchema.parse(req.body);
  const device = await prisma.cctvDevice.create({ data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'CCTV', recordId: device.id, newValues: body });
  res.status(201).json({ success: true, message: 'CCTV device added successfully', data: device });
};

export const updateCctvDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = cctvSchema.parse(req.body);
  const existing = await prisma.cctvDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('CCTV device not found', 404);
  const device = await prisma.cctvDevice.update({ where: { id: req.params.id }, data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'CCTV', recordId: device.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'CCTV device updated successfully', data: device });
};

export const deleteCctvDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.cctvDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('CCTV device not found', 404);
  await prisma.cctvDevice.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'CCTV', recordId: req.params.id });
  res.json({ success: true, message: 'CCTV device deleted successfully' });
};

export const importCctvDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0; const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.cctvDevice.create({ data: { serialNumber: String(row['Serial Number'] || ''), make: String(row['Make'] || ''), modelNumber: String(row['Model Number'] || '') } as never });
      imported++;
    } catch (err) { errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`); }
  }
  res.json({ success: true, message: `${imported} CCTV devices imported`, data: { imported, errors } });
};

export const exportCctvDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const devices = await prisma.cctvDevice.findMany({ where: { isDeleted: false }, include: { location: true, subLocation: true } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('CCTV');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Type', key: 'cctvType', width: 15 }, { header: 'Make', key: 'make', width: 20 }, { header: 'Model', key: 'modelNumber', width: 20 }, { header: 'Serial Number', key: 'serialNumber', width: 25 }, { header: 'IP Address', key: 'ipAddress', width: 18 }, { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 }];
  devices.forEach((d, i) => sheet.addRow({ sno: i + 1, cctvType: d.cctvType, make: d.make, modelNumber: d.modelNumber, serialNumber: d.serialNumber, ipAddress: d.ipAddress, status: d.status, location: d.location?.name }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=cctv_devices.xlsx');
  await workbook.xlsx.write(res);
};
