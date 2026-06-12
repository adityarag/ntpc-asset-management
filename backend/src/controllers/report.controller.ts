import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import ExcelJS from 'exceljs';

export const generateAssetReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const { format = 'excel', assetType, status, locationId } = req.query as Record<string, string>;

  const where = {
    isDeleted: false,
    ...(status && { status: status as never }),
    ...(locationId && { locationId }),
  };

  const [computers, printers, networkDevices, upsDevices, cctvDevices, otherComponents] = await Promise.all([
    (!assetType || assetType === 'COMPUTER') ? prisma.computer.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
    (!assetType || assetType === 'PRINTER') ? prisma.printer.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
    (!assetType || assetType === 'NETWORK') ? prisma.networkDevice.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
    (!assetType || assetType === 'UPS') ? prisma.upsDevice.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
    (!assetType || assetType === 'CCTV') ? prisma.cctvDevice.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
    (!assetType || assetType === 'OTHER') ? prisma.otherComponent.findMany({ where, include: { location: true, subLocation: true } }) : Promise.resolve([]),
  ]);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'NTPC IT Asset Management';
  workbook.created = new Date();

  const addSheetWithStyle = (name: string, columns: { header: string; key: string; width: number }[], rows: object[]) => {
    const sheet = workbook.addWorksheet(name);
    sheet.columns = columns;
    // Header style
    sheet.getRow(1).eachCell((cell) => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1565C0' } };
      cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    sheet.getRow(1).height = 22;
    rows.forEach((row, i) => {
      const r = sheet.addRow(row);
      if (i % 2 === 1) r.eachCell((cell) => { cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE3F2FD' } }; });
    });
    return sheet;
  };

  if (computers.length) {
    addSheetWithStyle('Computers', [
      { header: 'S.No', key: 'sno', width: 8 }, { header: 'Type', key: 'type', width: 15 }, { header: 'CPU Make', key: 'cpuMake', width: 20 },
      { header: 'Model', key: 'model', width: 20 }, { header: 'Serial No.', key: 'serial', width: 25 }, { header: 'Asset No.', key: 'asset', width: 20 },
      { header: 'IP Address', key: 'ip', width: 18 }, { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 },
    ], computers.map((c, i) => ({ sno: i + 1, type: c.computerType, cpuMake: c.cpuMake, model: c.modelNumber, serial: c.serialNumber, asset: c.assetNumber, ip: c.ipAddress, status: c.status, location: c.location?.name })));
  }
  if (printers.length) {
    addSheetWithStyle('Printers', [
      { header: 'S.No', key: 'sno', width: 8 }, { header: 'Type', key: 'type', width: 15 }, { header: 'Make', key: 'make', width: 20 },
      { header: 'Model', key: 'model', width: 20 }, { header: 'Serial No.', key: 'serial', width: 25 }, { header: 'Asset No.', key: 'asset', width: 20 },
      { header: 'Status', key: 'status', width: 15 }, { header: 'Location', key: 'location', width: 20 },
    ], printers.map((p, i) => ({ sno: i + 1, type: p.printerType, make: p.make, model: p.modelNumber, serial: p.serialNumber, asset: p.assetNumber, status: p.status, location: p.location?.name })));
  }
  // Network, UPS, CCTV, Other sheets follow same pattern...

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=asset_report_${new Date().toISOString().split('T')[0]}.xlsx`);
  await workbook.xlsx.write(res);
};

export const generateEmployeeReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const employees = await prisma.employee.findMany({
    where: { isDeleted: false },
    include: {
      location: true,
      assignments: {
        where: { status: 'ISSUED' },
        include: { computer: true, printer: true, networkDevice: true, upsDevice: true, cctvDevice: true, otherComponent: true },
      },
    },
    orderBy: { name: 'asc' },
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Employee Assets');
  sheet.columns = [
    { header: 'S.No', key: 'sno', width: 8 }, { header: 'Employee Name', key: 'name', width: 30 }, { header: 'Employee ID', key: 'empId', width: 18 },
    { header: 'Designation', key: 'designation', width: 25 }, { header: 'Location', key: 'location', width: 20 },
    { header: 'Asset Type', key: 'assetType', width: 18 }, { header: 'Serial Number', key: 'serial', width: 25 },
    { header: 'Asset Number', key: 'asset', width: 20 }, { header: 'Issue Date', key: 'issueDate', width: 15 },
  ];
  let sno = 1;
  employees.forEach((emp) => {
    if (emp.assignments.length === 0) {
      sheet.addRow({ sno: sno++, name: emp.name, empId: emp.employeeId, designation: emp.designation, location: emp.location?.name, assetType: 'No Assets', serial: '-', asset: '-', issueDate: '-' });
    } else {
      emp.assignments.forEach((a) => {
        const asset = a.computer || a.printer || a.networkDevice || a.upsDevice || a.cctvDevice || a.otherComponent;
        sheet.addRow({ sno: sno++, name: emp.name, empId: emp.employeeId, designation: emp.designation, location: emp.location?.name, assetType: a.assetType, serial: (asset as { serialNumber: string })?.serialNumber, asset: (asset as { assetNumber?: string })?.assetNumber, issueDate: a.issueDate ? new Date(a.issueDate).toLocaleDateString('en-IN') : '' });
      });
    }
  });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=employee_asset_report.xlsx');
  await workbook.xlsx.write(res);
};

export const generateLocationReport = async (req: AuthRequest, res: Response): Promise<void> => {
  res.json({ success: true, message: 'Location report generation — see /reports/assets with locationId filter' });
};

export const generateWarrantyReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const today = new Date();
  const thirtyDaysLater = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [computers, printers, networkDevices, upsDevices, cctvDevices, otherComponents] = await Promise.all([
    prisma.computer.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
    prisma.printer.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
    prisma.networkDevice.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
    prisma.upsDevice.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
    prisma.cctvDevice.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
    prisma.otherComponent.findMany({ where: { isDeleted: false, warrantyEnd: { lte: thirtyDaysLater } }, include: { location: true } }),
  ]);

  res.json({ success: true, data: { computers, printers, networkDevices, upsDevices, cctvDevices, otherComponents } });
};

export const generateStockReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const entries = await prisma.stockEntry.findMany({ where: { isDeleted: false }, orderBy: { createdAt: 'desc' } });
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Stock Report');
  sheet.columns = [{ header: 'S.No', key: 'sno', width: 8 }, { header: 'Description', key: 'description', width: 35 }, { header: 'Vendor', key: 'vendorName', width: 25 }, { header: 'Qty', key: 'quantity', width: 10 }, { header: 'Rate', key: 'rate', width: 12 }, { header: 'Total', key: 'totalAmount', width: 15 }, { header: 'Bill No.', key: 'billNumber', width: 18 }, { header: 'Date', key: 'billDate', width: 15 }];
  entries.forEach((e, i) => sheet.addRow({ sno: i + 1, description: e.description, vendorName: e.vendorName, quantity: e.quantity, rate: Number(e.rate), totalAmount: Number(e.totalAmount), billNumber: e.billNumber, billDate: e.billDate ? new Date(e.billDate).toLocaleDateString('en-IN') : '' }));
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename=stock_report.xlsx');
  await workbook.xlsx.write(res);
};

export const generateDisposedReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const [computers, printers, networkDevices, upsDevices, cctvDevices, otherComponents] = await Promise.all([
    prisma.computer.findMany({ where: { isDeleted: true }, include: { location: true } }),
    prisma.printer.findMany({ where: { isDeleted: true }, include: { location: true } }),
    prisma.networkDevice.findMany({ where: { isDeleted: true }, include: { location: true } }),
    prisma.upsDevice.findMany({ where: { isDeleted: true }, include: { location: true } }),
    prisma.cctvDevice.findMany({ where: { isDeleted: true }, include: { location: true } }),
    prisma.otherComponent.findMany({ where: { isDeleted: true }, include: { location: true } }),
  ]);
  res.json({ success: true, data: { computers, printers, networkDevices, upsDevices, cctvDevices, otherComponents } });
};

export const generateIssueReport = async (req: AuthRequest, res: Response): Promise<void> => {
  const issues = await prisma.assetAssignment.findMany({
    include: {
      employee: { select: { name: true, employeeId: true, designation: true } },
      location: { select: { name: true } },
      computer: { select: { serialNumber: true, assetNumber: true, cpuMake: true } },
      printer: { select: { serialNumber: true, assetNumber: true, make: true } },
      networkDevice: { select: { serialNumber: true, assetNumber: true, companyMake: true } },
      upsDevice: { select: { serialNumber: true, assetNumber: true, make: true } },
      cctvDevice: { select: { serialNumber: true, assetNumber: true, make: true } },
      otherComponent: { select: { serialNumber: true, assetNumber: true, itemName: true } },
    },
    orderBy: { issueDate: 'desc' },
  });
  res.json({ success: true, data: issues });
};
