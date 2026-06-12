import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';

const sundrySchema = z.object({
  description: z.string().min(1, 'Description is required'),
  vendorId: z.string().optional().nullable(),
  vendorName: z.string().optional(),
  quantity: z.number().int().positive(),
  rate: z.number().positive(),
  amount: z.number().positive(),
  totalAmount: z.number().positive(),
  billNumber: z.string().optional(),
  billDate: z.string().optional().nullable(),
  category: z.string().optional(),
  remarks: z.string().optional(),
});

export const getSundryPurchases = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const where = { isDeleted: false, ...(search && { OR: [{ description: { contains: search, mode: 'insensitive' as const } }, { billNumber: { contains: search, mode: 'insensitive' as const } }] }) };
  const [data, total] = await Promise.all([
    prisma.sundryPurchase.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: parseInt(limit) }),
    prisma.sundryPurchase.count({ where }),
  ]);
  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getSundryPurchaseById = async (req: AuthRequest, res: Response): Promise<void> => {
  const entry = await prisma.sundryPurchase.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!entry) throw new AppError('Sundry purchase not found', 404);
  res.json({ success: true, data: entry });
};

export const createSundryPurchase = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = sundrySchema.parse(req.body);
  const entry = await prisma.sundryPurchase.create({ data: { ...body, billDate: body.billDate ? new Date(body.billDate) : null, rate: body.rate as never, amount: body.amount as never, totalAmount: body.totalAmount as never } as never });
  await createAuditLog(req, { action: 'CREATE', module: 'SUNDRY', recordId: entry.id, newValues: body });
  res.status(201).json({ success: true, message: 'Sundry purchase created successfully', data: entry });
};

export const updateSundryPurchase = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = sundrySchema.parse(req.body);
  const existing = await prisma.sundryPurchase.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Sundry purchase not found', 404);
  const entry = await prisma.sundryPurchase.update({ where: { id: req.params.id }, data: { ...body, billDate: body.billDate ? new Date(body.billDate) : null, rate: body.rate as never, amount: body.amount as never, totalAmount: body.totalAmount as never } as never });
  await createAuditLog(req, { action: 'UPDATE', module: 'SUNDRY', recordId: entry.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Sundry purchase updated successfully', data: entry });
};

export const deleteSundryPurchase = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.sundryPurchase.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Sundry purchase not found', 404);
  await prisma.sundryPurchase.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'SUNDRY', recordId: req.params.id });
  res.json({ success: true, message: 'Sundry purchase deleted successfully' });
};

export const exportSundry = async (req: AuthRequest, res: Response): Promise<void> => {
  const entries = await prisma.sundryPurchase.findMany({ where: { isDeleted: false }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Sundry Purchases');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Description', key: 'description', width: 35 }, { header: 'Category', key: 'category', width: 20 }, { header: 'Vendor', key: 'vendorName', width: 25 }, { header: 'Quantity', key: 'quantity', width: 12 }, { header: 'Rate', key: 'rate', width: 12 }, { header: 'Total Amount', key: 'totalAmount', width: 15 }, { header: 'Bill Number', key: 'billNumber', width: 18 }, { header: 'Bill Date', key: 'billDate', width: 15 }, { header: 'Remarks', key: 'remarks', width: 30 }];
  entries.forEach((e, i) => sheet.addRow({ sno: i + 1, description: e.description, category: e.category, vendorName: e.vendorName, quantity: e.quantity, rate: Number(e.rate), totalAmount: Number(e.totalAmount), billNumber: e.billNumber, billDate: e.billDate ? new Date(e.billDate).toLocaleDateString('en-IN') : '', remarks: e.remarks }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=sundry_purchases.xlsx');
  await workbook.xlsx.write(res);
};
