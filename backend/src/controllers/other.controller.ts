import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const otherSchema = z.object({
  itemName: z.string().min(1, 'Item name is required'),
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

export const getOtherComponents = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, locationId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isDeleted: false, ...(status && { status: status as never }), ...(locationId && { locationId }), ...(search && { OR: [{ serialNumber: { contains: search, mode: 'insensitive' as const } }, { itemName: { contains: search, mode: 'insensitive' as const } }, { companyMake: { contains: search, mode: 'insensitive' as const } }] }) };
  const [data, total] = await Promise.all([
    prisma.otherComponent.findMany({ where, include: { location: { select: { name: true } }, subLocation: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.otherComponent.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getOtherComponentById = async (req: AuthRequest, res: Response): Promise<void> => {
  const component = await prisma.otherComponent.findFirst({ where: { id: req.params.id, isDeleted: false }, include: { location: true, subLocation: true } });
  if (!component) throw new AppError('Component not found', 404);
  res.json({ success: true, data: component });
};

export const createOtherComponent = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = otherSchema.parse(req.body);
  const component = await prisma.otherComponent.create({ data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'OTHER', recordId: component.id, newValues: body });
  res.status(201).json({ success: true, message: 'Component added successfully', data: component });
};

export const updateOtherComponent = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = otherSchema.parse(req.body);
  const existing = await prisma.otherComponent.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Component not found', 404);
  const component = await prisma.otherComponent.update({ where: { id: req.params.id }, data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'OTHER', recordId: component.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Component updated successfully', data: component });
};

export const deleteOtherComponent = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.otherComponent.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Component not found', 404);
  await prisma.otherComponent.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'OTHER', recordId: req.params.id });
  res.json({ success: true, message: 'Component deleted successfully' });
};

export const importOtherComponents = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0; const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.otherComponent.create({ data: { serialNumber: String(row['Serial Number'] || ''), itemName: String(row['Item Name'] || ''), companyMake: String(row['Company Make'] || ''), modelNumber: String(row['Model Number'] || '') } as never });
      imported++;
    } catch (err) { errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`); }
  }
  res.json({ success: true, message: `${imported} components imported`, data: { imported, errors } });
};

export const exportOtherComponents = async (req: AuthRequest, res: Response): Promise<void> => {
  const components = await prisma.otherComponent.findMany({ where: { isDeleted: false }, include: { location: true, subLocation: true } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Other Components');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Item Name', key: 'itemName', width: 25 }, { header: 'Company Make', key: 'companyMake', width: 20 }, { header: 'Model Number', key: 'modelNumber', width: 20 }, { header: 'Serial Number', key: 'serialNumber', width: 25 }, { header: 'Asset Number', key: 'assetNumber', width: 20 }, { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 }, { header: 'Remarks', key: 'remarks', width: 30 }];
  components.forEach((c, i) => sheet.addRow({ sno: i + 1, itemName: c.itemName, companyMake: c.companyMake, modelNumber: c.modelNumber, serialNumber: c.serialNumber, assetNumber: c.assetNumber, status: c.status, location: c.location?.name, remarks: c.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=other_components.xlsx');
  await workbook.xlsx.write(res);
};
