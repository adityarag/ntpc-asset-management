import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';
import ExcelJS from 'exceljs';
import { parseExcelBuffer } from '../utils/excel';

const employeeSchema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  name: z.string().min(1, 'Name is required'),
  designation: z.string().optional(),
  contactNumber: z.string().optional(),
  emailId: z.string().email().optional().nullable().or(z.literal('')),
  raxNumber: z.string().optional(),
  location: z.enum(['PLANT_AREA', 'ADMIN_BUILDING', 'SERVICE_BUILDING', 'TOWNSHIP']).default('PLANT_AREA'),
  subLocation: z.string().max(100).optional().nullable(),
  remarks: z.string().optional(),
});

export const getEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  const { search, location, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {
    isDeleted: false,
    ...(location && { location: location as any }),
    ...(search && {
      OR: [
        { name: { contains: search } },
        { employeeId: { contains: search } },
        { designation: { contains: search } },
      ],
    }),
  };

  const [data, total] = await Promise.all([
    prisma.employee.findMany({
      where,
      orderBy: { name: 'asc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.employee.count({ where }),
  ]);

  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getEmployeeById = async (req: AuthRequest, res: Response): Promise<void> => {
  const employee = await prisma.employee.findFirst({
    where: { id: req.params.id, isDeleted: false },
    include: {
      assignments: {
        where: { status: 'ISSUED' },
        include: { computer: true, printer: true, networkDevice: true, upsDevice: true, cctvDevice: true, otherComponent: true },
      },
    },
  });
  if (!employee) throw new AppError('Employee not found', 404);
  res.json({ success: true, data: employee });
};

export const createEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = employeeSchema.parse(req.body);
  const employee = await prisma.employee.create({ data: body });
  await createAuditLog(req, { action: 'CREATE', module: 'EMPLOYEE', recordId: employee.id, newValues: body });
  res.status(201).json({ success: true, message: 'Employee created successfully', data: employee });
};

export const updateEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = employeeSchema.parse(req.body);
  const existing = await prisma.employee.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Employee not found', 404);
  const employee = await prisma.employee.update({ where: { id: req.params.id }, data: body });
  await createAuditLog(req, { action: 'UPDATE', module: 'EMPLOYEE', recordId: employee.id, oldValues: existing, newValues: body });
  res.json({ success: true, message: 'Employee updated successfully', data: employee });
};

export const deleteEmployee = async (req: AuthRequest, res: Response): Promise<void> => {
  const existing = await prisma.employee.findFirst({ where: { id: req.params.id, isDeleted: false } });
  if (!existing) throw new AppError('Employee not found', 404);
  const activeAssignments = await prisma.assetAssignment.count({ where: { employeeId: req.params.id, status: 'ISSUED' } });
  if (activeAssignments > 0) throw new AppError('Cannot delete employee with active asset assignments.', 400);
  await prisma.employee.update({ where: { id: req.params.id }, data: { isDeleted: true, deletedAt: new Date() } });
  await createAuditLog(req, { action: 'DELETE', module: 'EMPLOYEE', recordId: req.params.id, oldValues: existing });
  res.json({ success: true, message: 'Employee deleted successfully' });
};

export const importEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.file) throw new AppError('No file uploaded', 400);
  const rows = await parseExcelBuffer(req.file.buffer);
  const errors: string[] = [];
  let imported = 0;

  for (const row of rows) {
    try {
      await prisma.employee.upsert({
        where: { employeeId: String(row['Employee ID'] || row['EMP ID'] || '') },
        update: {
          name: String(row['Name'] || row['Employee Name'] || ''),
          designation: String(row['Designation'] || ''),
          contactNumber: String(row['Contact Number'] || ''),
          emailId: String(row['Email ID'] || ''),
          raxNumber: String(row['RAX No'] || ''),
          location: (String(row['Location'] || 'PLANT_AREA').toUpperCase().replace(/\s+/g, '_') as never) || 'PLANT_AREA',
          subLocation: String(row['Sub Location'] || ''),
          remarks: String(row['Remarks'] || ''),
        },
        create: {
          employeeId: String(row['Employee ID'] || row['EMP ID'] || ''),
          name: String(row['Name'] || row['Employee Name'] || ''),
          designation: String(row['Designation'] || ''),
          contactNumber: String(row['Contact Number'] || ''),
          emailId: String(row['Email ID'] || ''),
          raxNumber: String(row['RAX No'] || ''),
          location: (String(row['Location'] || 'PLANT_AREA').toUpperCase().replace(/\s+/g, '_') as never) || 'PLANT_AREA',
          subLocation: String(row['Sub Location'] || ''),
          remarks: String(row['Remarks'] || ''),
        },
      });
      imported++;
    } catch (err) {
      errors.push(`Row ${imported + errors.length + 2}: ${(err as Error).message}`);
    }
  }

  await createAuditLog(req, { action: 'IMPORT', module: 'EMPLOYEE', newValues: { imported, errors: errors.length } });
  res.json({ success: true, message: `${imported} employees imported`, data: { imported, errors } });
};

export const exportEmployees = async (req: AuthRequest, res: Response): Promise<void> => {
  const employees = await prisma.employee.findMany({
    where: { isDeleted: false },
    
    orderBy: { name: 'asc' },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Employees');
  sheet.columns = [
    { header: 'S.No', key: 'sno', width: 8 },
    { header: 'Employee ID', key: 'employeeId', width: 18 },
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Designation', key: 'designation', width: 25 },
    { header: 'Contact Number', key: 'contactNumber', width: 18 },
    { header: 'Email ID', key: 'emailId', width: 30 },
    { header: 'RAX No', key: 'raxNumber', width: 15 },
    { header: 'Location', key: 'location', width: 20 },
    { header: 'Sub Location', key: 'subLocation', width: 20 },
    { header: 'Remarks', key: 'remarks', width: 30 },
  ];
  employees.forEach((emp, i) => {
    sheet.addRow({
      sno: i + 1,
      employeeId: emp.employeeId,
      name: emp.name,
      designation: emp.designation,
      contactNumber: emp.contactNumber,
      emailId: emp.emailId,
      raxNumber: emp.raxNumber,
      location: emp.location,
      subLocation: emp.subLocation,
      remarks: emp.remarks,
    });
  });

  await createAuditLog(req, { action: 'EXPORT', module: 'EMPLOYEE' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=employees.xlsx');
  await workbook.xlsx.write(res);
};
