import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { createAuditLog } from '../middlewares/auditLog';
import { z } from 'zod';

const issueSchema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  assetType: z.enum(['COMPUTER', 'PRINTER', 'NETWORK', 'UPS', 'CCTV', 'OTHER']),
  assetId: z.string().min(1, 'Asset is required'),
  issueDate: z.string().optional(),
  accessories: z.string().optional(),
  locationId: z.string().optional(),
  subLocationId: z.string().optional(),
  remarks: z.string().optional(),
});

const returnSchema = z.object({
  assignmentId: z.string().min(1, 'Assignment ID is required'),
  returnDate: z.string().optional(),
  remarks: z.string().optional(),
});

const transferSchema = z.object({
  assignmentId: z.string().min(1, 'Assignment ID is required'),
  newEmployeeId: z.string().min(1, 'New employee is required'),
  transferDate: z.string().optional(),
  remarks: z.string().optional(),
});

type AssetType = 'COMPUTER' | 'PRINTER' | 'NETWORK' | 'UPS' | 'CCTV' | 'OTHER';

const getAssetModel = (assetType: AssetType) => {
  const map = {
    COMPUTER: prisma.computer,
    PRINTER: prisma.printer,
    NETWORK: prisma.networkDevice,
    UPS: prisma.upsDevice,
    CCTV: prisma.cctvDevice,
    OTHER: prisma.otherComponent,
  };
  return map[assetType];
};

const getAssignmentField = (assetType: AssetType) => {
  const map: Record<AssetType, string> = {
    COMPUTER: 'computerId',
    PRINTER: 'printerId',
    NETWORK: 'networkDeviceId',
    UPS: 'upsDeviceId',
    CCTV: 'cctvDeviceId',
    OTHER: 'otherComponentId',
  };
  return map[assetType];
};

export const issueAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = issueSchema.parse(req.body);
  const { employeeId, assetType, assetId, issueDate, accessories, locationId, subLocationId, remarks } = body;

  // Check asset exists and is available
  const asset = await (getAssetModel(assetType) as typeof prisma.computer).findFirst({
    where: { id: assetId, isDeleted: false } as never,
  });
  if (!asset) throw new AppError('Asset not found', 404);
  if ((asset as { status: string }).status === 'ISSUED') throw new AppError('Asset is already issued to someone else.', 400);

  // Check employee exists
  const employee = await prisma.employee.findFirst({ where: { id: employeeId, isDeleted: false } });
  if (!employee) throw new AppError('Employee not found', 404);

  // Create assignment
  const assignment = await prisma.assetAssignment.create({
    data: {
      employeeId,
      assetType,
      [getAssignmentField(assetType)]: assetId,
      issueDate: issueDate ? new Date(issueDate) : new Date(),
      accessories,
      locationId,
      subLocationId,
      remarks,
      status: 'ISSUED',
    },
  });

  // Update asset status
  await (getAssetModel(assetType) as typeof prisma.computer).update({
    where: { id: assetId } as never,
    data: { status: 'ISSUED' } as never,
  });

  // Create history record
  await prisma.assetHistory.create({
    data: {
      assetType,
      [getAssignmentField(assetType)]: assetId,
      employeeId,
      action: 'ISSUED',
      actionDate: issueDate ? new Date(issueDate) : new Date(),
      toEmployee: employee.name,
      toLocation: locationId,
      remarks,
      performedBy: req.user!.username,
    },
  });

  await createAuditLog(req, { action: 'ISSUE', module: assetType, recordId: assetId, newValues: body });
  res.status(201).json({ success: true, message: 'Asset issued successfully', data: assignment });
};

export const returnAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = returnSchema.parse(req.body);
  const { assignmentId, returnDate, remarks } = body;

  const assignment = await prisma.assetAssignment.findUnique({
    where: { id: assignmentId },
    include: { employee: true },
  });
  if (!assignment) throw new AppError('Assignment not found', 404);
  if (assignment.status !== 'ISSUED') throw new AppError('Asset is not currently issued.', 400);

  // Update assignment
  await prisma.assetAssignment.update({
    where: { id: assignmentId },
    data: { status: 'RETURNED', returnDate: returnDate ? new Date(returnDate) : new Date(), remarks },
  });

  // Update asset status
  const assetType = assignment.assetType as AssetType;
  const assetId = assignment.computerId || assignment.printerId || assignment.networkDeviceId || assignment.upsDeviceId || assignment.cctvDeviceId || assignment.otherComponentId;
  if (assetId) {
    await (getAssetModel(assetType) as typeof prisma.computer).update({
      where: { id: assetId } as never,
      data: { status: 'AVAILABLE' } as never,
    });
    await prisma.assetHistory.create({
      data: {
        assetType,
        [getAssignmentField(assetType)]: assetId,
        employeeId: assignment.employeeId,
        action: 'RETURNED',
        actionDate: returnDate ? new Date(returnDate) : new Date(),
        fromEmployee: assignment.employee.name,
        remarks,
        performedBy: req.user!.username,
      },
    });
  }

  await createAuditLog(req, { action: 'RETURN', module: assetType, recordId: assignmentId });
  res.json({ success: true, message: 'Asset returned successfully' });
};

export const transferAsset = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = transferSchema.parse(req.body);
  const { assignmentId, newEmployeeId, transferDate, remarks } = body;

  const assignment = await prisma.assetAssignment.findUnique({
    where: { id: assignmentId },
    include: { employee: true },
  });
  if (!assignment) throw new AppError('Assignment not found', 404);
  if (assignment.status !== 'ISSUED') throw new AppError('Asset is not currently issued.', 400);

  const newEmployee = await prisma.employee.findFirst({ where: { id: newEmployeeId, isDeleted: false } });
  if (!newEmployee) throw new AppError('New employee not found', 404);

  const assetType = assignment.assetType as AssetType;
  const assetId = assignment.computerId || assignment.printerId || assignment.networkDeviceId || assignment.upsDeviceId || assignment.cctvDeviceId || assignment.otherComponentId;

  // Close current assignment
  await prisma.assetAssignment.update({
    where: { id: assignmentId },
    data: { status: 'TRANSFERRED', returnDate: transferDate ? new Date(transferDate) : new Date(), remarks },
  });

  // Create new assignment
  const newAssignment = await prisma.assetAssignment.create({
    data: {
      employeeId: newEmployeeId,
      assetType,
      [getAssignmentField(assetType)]: assetId,
      issueDate: transferDate ? new Date(transferDate) : new Date(),
      accessories: assignment.accessories,
      locationId: assignment.locationId,
      subLocationId: assignment.subLocationId,
      remarks,
      status: 'ISSUED',
      transferredFromId: assignmentId,
    },
  });

  // Create history record
  if (assetId) {
    await prisma.assetHistory.create({
      data: {
        assetType,
        [getAssignmentField(assetType)]: assetId,
        employeeId: newEmployeeId,
        action: 'TRANSFERRED',
        actionDate: transferDate ? new Date(transferDate) : new Date(),
        fromEmployee: assignment.employee.name,
        toEmployee: newEmployee.name,
        remarks,
        performedBy: req.user!.username,
      },
    });
  }

  await createAuditLog(req, { action: 'TRANSFER', module: assetType, recordId: assetId || assignmentId });
  res.json({ success: true, message: 'Asset transferred successfully', data: newAssignment });
};

export const getIssues = async (req: AuthRequest, res: Response): Promise<void> => {
  const { assetType, status = 'ISSUED', employeeId, page = '1', limit = '50' } = req.query as Record<string, string>;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const where = {
    ...(status && { status: status as never }),
    ...(assetType && { assetType }),
    ...(employeeId && { employeeId }),
  };

  const [data, total] = await Promise.all([
    prisma.assetAssignment.findMany({
      where,
      include: {
        employee: { select: { name: true, employeeId: true, designation: true } },
        location: { select: { name: true } },
        subLocation: { select: { name: true } },
        computer: { select: { serialNumber: true, cpuMake: true, modelNumber: true, assetNumber: true } },
        printer: { select: { serialNumber: true, make: true, modelNumber: true, assetNumber: true } },
        networkDevice: { select: { serialNumber: true, companyMake: true, modelNumber: true, assetNumber: true } },
        upsDevice: { select: { serialNumber: true, make: true, modelNumber: true, assetNumber: true } },
        cctvDevice: { select: { serialNumber: true, make: true, modelNumber: true, assetNumber: true } },
        otherComponent: { select: { serialNumber: true, itemName: true, companyMake: true, assetNumber: true } },
      },
      orderBy: { issueDate: 'desc' },
      skip,
      take: parseInt(limit),
    }),
    prisma.assetAssignment.count({ where }),
  ]);

  res.json({ success: true, data, meta: { total, page: parseInt(page), limit: parseInt(limit) } });
};

export const getIssueHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  const { assetType, assetId } = req.params;
  const field = getAssignmentField(assetType as AssetType);

  const history = await prisma.assetHistory.findMany({
    where: { assetType: assetType.toUpperCase(), [field]: assetId },
    include: { employee: { select: { name: true, employeeId: true } } },
    orderBy: { actionDate: 'desc' },
  });

  res.json({ success: true, data: history });
};
