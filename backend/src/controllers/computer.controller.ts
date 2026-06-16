import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const computerSchema = z.object({
  computerType: z.enum(['DESKTOP', 'LAPTOP', 'SERVER', 'WORKSTATION', 'ALL_IN_ONE', 'MINI_PC', 'OTHER']).default('DESKTOP'),
  cpuMake: z.string().optional(),
  modelNumber: z.string().optional(),
  serialNumber: z.string().min(1, 'Serial number is required'),
  poNumber: z.string().optional(),
  poDate: z.string().optional().nullable(),
  warrantyStart: z.string().optional().nullable(),
  warrantyEnd: z.string().optional().nullable(),
  installationDate: z.string().optional().nullable(),
  assetNumber: z.string().optional().nullable(),
  ipAddress: z.string().optional(),
  hostName: z.string().optional().nullable(),
  macAddress: z.string().optional(),
  issueDate: z.string().optional().nullable(),
  issuePurpose: z.string().optional().nullable(),
  location: z.enum(['PLANT_AREA', 'ADMIN_BUILDING', 'SERVICE_BUILDING', 'TOWNSHIP']).default('PLANT_AREA'),
  subLocation: z.string().max(100).optional().nullable(),
  remarks: z.string().optional(),
  status: z.enum(['AVAILABLE', 'ISSUED', 'DISPOSED', 'UNDER_REPAIR', 'RETURNED']).default('AVAILABLE'),
});

const toDate = (val?: string | null) => (val ? new Date(val) : null);

export const getComputers = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, status, location, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {
    isDeleted: false,
    ...(status && { status: status as never }),
    ...(location && { location: location as any }),
    ...(search && {
      OR: [
        { serialNumber: { contains: search } },
        { assetNumber: { contains: search } },
        { cpuMake: { contains: search } },
        { modelNumber: { contains: search } },
        { ipAddress: { contains: search } },
      ],
    }),
  };

  const [data, total] = await Promise.all([
    prisma.computer.findMany({
      where,
      
      orderBy: { createdAt: 'desc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.computer.count({ where }),
  ]);

  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getComputerById = async (req: AuthRequest, res: Response): Promise<void> => {
  const computer = await prisma.computer.findFirst({
    where: { id: req.params.id, isDeleted: false },
    include: { assignments: { where: { status: 'ISSUED' }, include: { employee: true } } },
  });
  if (!computer) throw new AppError('Computer not found', 404);
  res.json({ success: true, data: computer });
};

export const createComputer = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = computerSchema.parse(req.body);
  const computer = await prisma.computer.create({
    data: {
      ...body,
      poDate: toDate(body.poDate),
      warrantyStart: toDate(body.warrantyStart),
      warrantyEnd: toDate(body.warrantyEnd),
      installationDate: toDate(body.installationDate),
      issueDate: toDate(body.issueDate),
      assetNumber: body.assetNumber || null,
    } as never,
  });
  await prisma.assetHistory.create({
    data: {
      assetType: 'COMPUTER',
      computerId: computer.id,
      action: 'CREATED',
      actionDate: new Date(),
      remarks: 'Asset registered in system',
      performedBy: req.user!.username,
    }
  });
  await createAuditLog(req, { action: 'CREATE', module: 'COMPUTER', recordId: computer.id, newValues: body });
  res.status(201).json({ success: true, message: 'Computer added successfully', data: computer });
};

export const updateComputer = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = computerSchema.parse(req.body);
  const existing = await prisma.computer.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Computer not found', 404);
  const computer = await prisma.computer.update({
    where: { id: req.params.id },
    data: {
      ...body,
      poDate: toDate(body.poDate),
      warrantyStart: toDate(body.warrantyStart),
      warrantyEnd: toDate(body.warrantyEnd),
      installationDate: toDate(body.installationDate),
      issueDate: toDate(body.issueDate),
      assetNumber: body.assetNumber || null,
    } as never,
  });
  await prisma.assetHistory.create({
    data: {
      assetType: 'COMPUTER',
      computerId: computer.id,
      action: 'UPDATED',
      actionDate: new Date(),
      remarks: 'Asset details updated',
      performedBy: req.user!.username,
    }
  });
  await createAuditLog(req, { action: 'UPDATE', module: 'COMPUTER', recordId: computer.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Computer updated successfully', data: computer });
};

export const deleteComputer = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.computer.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Computer not found', 404);
  if (existing.status === 'ISSUED') throw new AppError('Cannot delete an issued computer. Return it first.', 400);
  await prisma.computer.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await prisma.assetHistory.create({
    data: {
      assetType: 'COMPUTER',
      computerId: req.params.id,
      action: 'DELETED',
      actionDate: new Date(),
      remarks: 'Asset marked as deleted',
      performedBy: req.user!.username,
    }
  });
  await createAuditLog(req, { action: 'DELETE', module: 'COMPUTER', recordId: req.params.id, oldValues: existing });
  res.json({ success: true, message: 'Computer deleted successfully' });
};

export const importComputers = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  let imported = 0;
  const errors: string[] = [];
  for (const row of rows) {
    try {
      await prisma.computer.create({
        data: {
          computerType: (String(row['Computer Type'] || 'DESKTOP').toUpperCase().replace(/\s+/g, '_') as never) || 'DESKTOP',
          cpuMake: String(row['CPU Make'] || ''),
          modelNumber: String(row['Model Number'] || ''),
          serialNumber: String(row['Serial Number'] || ''),
          poNumber: String(row['PO Number'] || ''),
          assetNumber: String(row['Asset Number'] || '') || null,
          ipAddress: String(row['IP Address'] || ''),
          macAddress: String(row['MAC Address'] || ''),
          remarks: String(row['Remarks'] || ''),
        } as never,
      });
      imported++;
    } catch (err) {
      errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`);
    }
  }
  await createAuditLog(req, { action: 'IMPORT', module: 'COMPUTER', newValues: { imported } });
  res.json({ success: true, message: `${imported} computers imported`, data: { imported, errors } });
};

export const exportComputers = async (req: AuthRequest, res: Response): Promise<void> => {
  const computers = await prisma.computer.findMany({
    where: { isDeleted: false },
    
    orderBy: { createdAt: 'desc' },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Computers');
  sheet.columns = [
    { header: 'S.No', key: 'sno', width: 8 },
    { header: 'Computer Type', key: 'computerType', width: 15 },
    { header: 'CPU Make', key: 'cpuMake', width: 20 },
    { header: 'Model Number', key: 'modelNumber', width: 20 },
    { header: 'Serial Number', key: 'serialNumber', width: 25 },
    { header: 'Asset Number', key: 'assetNumber', width: 20 },
    { header: 'PO Number', key: 'poNumber', width: 18 },
    { header: 'IP Address', key: 'ipAddress', width: 18 },
    { header: 'MAC Address', key: 'macAddress', width: 20 },
    { header: 'Status', key: 'status', width: 15 },
    { header: 'Location', key: 'location', width: 20 },
    { header: 'Sub Location', key: 'subLocation', width: 20 },
    { header: 'Remarks', key: 'remarks', width: 30 },
  ];
  computers.forEach((c, i) => {
    sheet.addRow({
      sno: i + 1, computerType: c.computerType, cpuMake: c.cpuMake, modelNumber: c.modelNumber,
      serialNumber: c.serialNumber, assetNumber: c.assetNumber, poNumber: c.poNumber,
      ipAddress: c.ipAddress, macAddress: c.macAddress, status: c.status,
      location: c.location, subLocation: c.subLocation, remarks: c.remarks,
    });
  });

  await createAuditLog(req, { action: 'EXPORT', module: 'COMPUTER' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=computers.xlsx');
  await workbook.xlsx.write(res);
};
