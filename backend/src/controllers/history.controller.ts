import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';

const getAssignmentField = (assetType: string) => {
  const map: Record<string, string> = {
    COMPUTER: 'computerId',
    PRINTER: 'printerId',
    NETWORK: 'networkDeviceId',
    UPS: 'upsDeviceId',
    CCTV: 'cctvDeviceId',
    OTHER: 'otherComponentId',
  };
  return map[assetType.toUpperCase()] || 'computerId';
};

export const getAssetHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  const { assetType, assetId } = req.params;

  if (!assetType || !assetId) {
    throw new AppError('Asset type and ID are required', 400);
  }

  const fieldName = getAssignmentField(assetType);

  const history = await prisma.assetHistory.findMany({
    where: {
      assetType: assetType.toUpperCase(),
      [fieldName]: assetId,
    },
    include: {
      employee: {
        select: {
          id: true,
          name: true,
          employeeId: true,
        }
      }
    },
    orderBy: {
      actionDate: 'asc',
    },
  });

  res.json({
    success: true,
    data: history,
  });
};
