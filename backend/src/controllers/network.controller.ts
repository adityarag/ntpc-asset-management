import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const networkSchema = z.object({
  componentType: z.enum(['SWITCH', 'ROUTER', 'FIREWALL', 'ACCESS_POINT', 'MODEM', 'PATCH_PANEL', 'MEDIA_CONVERTER', 'OTHER']).default('SWITCH'),
  companyMake: z.string().optional(),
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

export const getNetworkDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, locationId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isDeleted: false, ...(status && { status: status as never }), ...(locationId && { locationId }), ...(search && { OR: [{ serialNumber: { contains: search, mode: 'insensitive' as const } }, { companyMake: { contains: search, mode: 'insensitive' as const } }, { modelNumber: { contains: search, mode: 'insensitive' as const } }] }) };
  const [data, total] = await Promise.all([
    prisma.networkDevice.findMany({ where, include: { location: { select: { name: true } }, subLocation: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.networkDevice.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getNetworkDeviceById = async (req: AuthRequest, res: Response): Promise<void> => {
  const device = await prisma.networkDevice.findFirst({ where: { id: req.params.id, isDeleted: false }, include: { location: true, subLocation: true } });
  if (!device) throw new AppError('Network device not found', 404);
  res.json({ success: true, data: device });
};

export const createNetworkDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = networkSchema.parse(req.body);
  const device = await prisma.networkDevice.create({ data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'NETWORK', recordId: device.id, newValues: body });
  res.status(201).json({ success: true, message: 'Network device added successfully', data: device });
};

export const updateNetworkDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = networkSchema.parse(req.body);
  const existing = await prisma.networkDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Network device not found', 404);
  const device = await prisma.networkDevice.update({ where: { id: req.params.id }, data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'NETWORK', recordId: device.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Network device updated successfully', data: device });
};

export const deleteNetworkDevice = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.networkDevice.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Network device not found', 404);
  await prisma.networkDevice.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'NETWORK', recordId: req.params.id });
  res.json({ success: true, message: 'Network device deleted successfully' });
};

export const importNetworkDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0; const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.networkDevice.create({ data: { serialNumber: String(row['Serial Number'] || ''), companyMake: String(row['Company Make'] || ''), modelNumber: String(row['Model Number'] || ''), assetNumber: String(row['Asset Number'] || '') || null } as never });
      imported++;
    } catch (err) { errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`); }
  }
  res.json({ success: true, message: `${imported} network devices imported`, data: { imported, errors } });
};

export const exportNetworkDevices = async (req: AuthRequest, res: Response): Promise<void> => {
  const devices = await prisma.networkDevice.findMany({ where: { isDeleted: false }, include: { location: true, subLocation: true }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Network Devices');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Component Type', key: 'componentType', width: 20 }, { header: 'Company Make', key: 'companyMake', width: 20 }, { header: 'Model Number', key: 'modelNumber', width: 20 }, { header: 'Serial Number', key: 'serialNumber', width: 25 }, { header: 'Asset Number', key: 'assetNumber', width: 20 }, { header: 'IP Address', key: 'ipAddress', width: 18 }, { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 }, { header: 'Remarks', key: 'remarks', width: 30 }];
  devices.forEach((d, i) => sheet.addRow({ sno: i + 1, componentType: d.componentType, companyMake: d.companyMake, modelNumber: d.modelNumber, serialNumber: d.serialNumber, assetNumber: d.assetNumber, ipAddress: d.ipAddress, status: d.status, location: d.location?.name, remarks: d.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=network_devices.xlsx');
  await workbook.xlsx.write(res);
};
