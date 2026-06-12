import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const printerSchema = z.object({
  printerType: z.enum(['INKJET', 'LASER', 'DOT_MATRIX', 'SCANNER', 'MULTIFUNCTION', 'PLOTTER', 'OTHER']).default('LASER'),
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

export const getPrinters = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, locationId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {
    isDeleted: false,
    ...(status && { status: status as never }),
    ...(locationId && { locationId }),
    ...(search && { OR: [
      { serialNumber: { contains: search, mode: 'insensitive' as const } },
      { make: { contains: search, mode: 'insensitive' as const } },
      { modelNumber: { contains: search, mode: 'insensitive' as const } },
      { assetNumber: { contains: search, mode: 'insensitive' as const } },
    ]}),
  };
  const [data, total] = await Promise.all([
    prisma.printer.findMany({ where, include: { location: { select: { name: true } }, subLocation: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.printer.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getPrinterById = async (req: AuthRequest, res: Response): Promise<void> => {
  const printer = await prisma.printer.findFirst({ where: { id: req.params.id, isDeleted: false }, include: { location: true, subLocation: true } });
  if (!printer) throw new AppError('Printer not found', 404);
  res.json({ success: true, data: printer });
};

export const createPrinter = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = printerSchema.parse(req.body);
  const printer = await prisma.printer.create({ data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'PRINTER', recordId: printer.id, newValues: body });
  res.status(201).json({ success: true, message: 'Printer added successfully', data: printer });
};

export const updatePrinter = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = printerSchema.parse(req.body);
  const existing = await prisma.printer.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Printer not found', 404);
  const printer = await prisma.printer.update({ where: { id: req.params.id }, data: { ...body, poDate: toDate(body.poDate), warrantyStart: toDate(body.warrantyStart), warrantyEnd: toDate(body.warrantyEnd), installationDate: toDate(body.installationDate), assetNumber: body.assetNumber || null } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'PRINTER', recordId: printer.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Printer updated successfully', data: printer });
};

export const deletePrinter = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.printer.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Printer not found', 404);
  if (existing.status === 'ISSUED') throw new AppError('Cannot delete an issued printer.', 400);
  await prisma.printer.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'PRINTER', recordId: req.params.id });
  res.json({ success: true, message: 'Printer deleted successfully' });
};

export const importPrinters = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0; const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.printer.create({ data: { serialNumber: String(row['Serial Number'] || ''), make: String(row['Make'] || ''), modelNumber: String(row['Model Number'] || ''), poNumber: String(row['PO Number'] || ''), assetNumber: String(row['Asset Number'] || '') || null, ipAddress: String(row['IP Address'] || ''), remarks: String(row['Remarks'] || '') } as never });
      imported++;
    } catch (err) { errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`); }
  }
  res.json({ success: true, message: `${imported} printers imported`, data: { imported, errors } });
};

export const exportPrinters = async (req: AuthRequest, res: Response): Promise<void> => {
  const printers = await prisma.printer.findMany({ where: { isDeleted: false }, include: { location: true, subLocation: true }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Printers');
  sheet.columns = [
    { header: 'S.No', key: 'sno', width: 8 }, { header: 'Type', key: 'printerType', width: 15 },
    { header: 'Make', key: 'make', width: 20 }, { header: 'Model Number', key: 'modelNumber', width: 20 },
    { header: 'Serial Number', key: 'serialNumber', width: 25 }, { header: 'Asset Number', key: 'assetNumber', width: 20 },
    { header: 'IP Address', key: 'ipAddress', width: 18 }, { header: 'Status', key: 'status', width: 15 },
    { header: 'Location', key: 'location', width: 20 }, { header: 'Remarks', key: 'remarks', width: 30 },
  ];
  printers.forEach((p, i) => sheet.addRow({ sno: i + 1, printerType: p.printerType, make: p.make, modelNumber: p.modelNumber, serialNumber: p.serialNumber, assetNumber: p.assetNumber, ipAddress: p.ipAddress, status: p.status, location: p.location?.name, remarks: p.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=printers.xlsx');
  await workbook.xlsx.write(res);
};
