import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';

export const getAssetSummary = async (_req: AuthRequest, res: Response): Promise<void> => {
  const [
    computerTotal, computerIssued,
    printerTotal, printerIssued,
    networkTotal, networkIssued,
    upsTotal, upsIssued,
    cctvTotal, cctvIssued,
    otherTotal, otherIssued,
    employeeTotal,
  ] = await Promise.all([
    prisma.computer.count({ where: { isDeleted: false } }),
    prisma.computer.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.printer.count({ where: { isDeleted: false } }),
    prisma.printer.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.networkDevice.count({ where: { isDeleted: false } }),
    prisma.networkDevice.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.upsDevice.count({ where: { isDeleted: false } }),
    prisma.upsDevice.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.cctvDevice.count({ where: { isDeleted: false } }),
    prisma.cctvDevice.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.otherComponent.count({ where: { isDeleted: false } }),
    prisma.otherComponent.count({ where: { isDeleted: false, status: 'ISSUED' } }),
    prisma.employee.count({ where: { isDeleted: false } }),
  ]);

  const summary = [
    { assetType: 'Computer', total: computerTotal, issued: computerIssued, available: computerTotal - computerIssued },
    { assetType: 'Printer/Scanner', total: printerTotal, issued: printerIssued, available: printerTotal - printerIssued },
    { assetType: 'Network Equipment', total: networkTotal, issued: networkIssued, available: networkTotal - networkIssued },
    { assetType: 'UPS', total: upsTotal, issued: upsIssued, available: upsTotal - upsIssued },
    { assetType: 'CCTV', total: cctvTotal, issued: cctvIssued, available: cctvTotal - cctvIssued },
    { assetType: 'Other Components', total: otherTotal, issued: otherIssued, available: otherTotal - otherIssued },
  ];

  const grandTotal = {
    total: summary.reduce((s, r) => s + r.total, 0),
    issued: summary.reduce((s, r) => s + r.issued, 0),
    available: summary.reduce((s, r) => s + r.available, 0),
  };

  res.json({ success: true, data: { summary, grandTotal, employeeTotal } });
};
