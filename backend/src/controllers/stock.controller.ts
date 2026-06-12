import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';

const stockSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  vendorId: z.string().optional().nullable(),
  vendorName: z.string().optional(),
  quantity: z.number().int().positive('Quantity must be positive'),
  rate: z.number().positive('Rate must be positive'),
  amount: z.number().positive(),
  totalAmount: z.number().positive(),
  billNumber: z.string().optional(),
  billDate: z.string().optional().nullable(),
  remarks: z.string().optional(),
});

export const getStockEntries = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = {
    isDeleted: false,
    ...(search && { OR: [{ description: { contains: search, mode: 'insensitive' as const } }, { billNumber: { contains: search, mode: 'insensitive' as const } }, { vendorName: { contains: search, mode: 'insensitive' as const } }] }),
  };
  const [data, total] = await Promise.all([
    prisma.stockEntry.findMany({ where, include: { vendor: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.stockEntry.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getStockEntryById = async (req: AuthRequest, res: Response): Promise<void> => {
  const entry = await prisma.stockEntry.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!entry) throw new AppError('Stock entry not found', 404);
  res.json({ success: true, data: entry });
};

export const createStockEntry = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = stockSchema.parse(req.body);
  const entry = await prisma.stockEntry.create({ data: { ...body, billDate: body.billDate ? new Date(body.billDate) : null, rate: body.rate as never, amount: body.amount as never, totalAmount: body.totalAmount as never } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'STOCK', recordId: entry.id, newValues: body });
  res.status(201).json({ success: true, message: 'Stock entry created successfully', data: entry });
};

export const updateStockEntry = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = stockSchema.parse(req.body);
  const existing = await prisma.stockEntry.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Stock entry not found', 404);
  const entry = await prisma.stockEntry.update({ where: { id: req.params.id }, data: { ...body, billDate: body.billDate ? new Date(body.billDate) : null, rate: body.rate as never, amount: body.amount as never, totalAmount: body.totalAmount as never } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'STOCK', recordId: entry.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Stock entry updated successfully', data: entry });
};

export const deleteStockEntry = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.stockEntry.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Stock entry not found', 404);
  await prisma.stockEntry.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'STOCK', recordId: req.params.id });
  res.json({ success: true, message: 'Stock entry deleted successfully' });
};

export const exportStock = async (req: AuthRequest, res: Response): Promise<void> => {
  const entries = await prisma.stockEntry.findMany({ where: { isDeleted: false }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Stock Register');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Description', key: 'description', width: 35 }, { header: 'Vendor', key: 'vendorName', width: 25 }, { header: 'Quantity', key: 'quantity', width: 12 }, { header: 'Rate', key: 'rate', width: 12 }, { header: 'Amount', key: 'amount', width: 15 }, { header: 'Total Amount', key: 'totalAmount', width: 15 }, { header: 'Bill Number', key: 'billNumber', width: 18 }, { header: 'Bill Date', key: 'billDate', width: 15 }, { header: 'Remarks', key: 'remarks', width: 30 }];
  entries.forEach((e, i) => sheet.addRow({ sno: i + 1, description: e.description, vendorName: e.vendorName, quantity: e.quantity, rate: Number(e.rate), amount: Number(e.amount), totalAmount: Number(e.totalAmount), billNumber: e.billNumber, billDate: e.billDate ? new Date(e.billDate).toLocaleDateString('en-IN') : '', remarks: e.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=stock_register.xlsx');
  await workbook.xlsx.write(res);
};
