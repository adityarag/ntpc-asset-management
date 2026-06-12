import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middlewares/auth';
import { AppError } from '../middlewares/errorHandler';
import { z } from 'zod';

const settingsSchema = z.object({
  ntpcLogoUrl: z.string().optional(),
  heroBannerUrl: z.string().optional(),
});

export const getSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  const settings = await prisma.systemSetting.findMany();
  const map: Record<string, string | null> = {};
  settings.forEach(s => {
    map[s.settingKey] = s.settingValue;
  });

  res.json({
    success: true,
    data: {
      ntpcLogoUrl: map['NTPC_LOGO_URL'] || null,
      heroBannerUrl: map['HERO_BANNER_URL'] || null,
    }
  });
};

export const updateSettings = async (req: AuthRequest, res: Response): Promise<void> => {
  const body = settingsSchema.parse(req.body);
  
  const updates = [];
  
  if (body.ntpcLogoUrl !== undefined) {
    updates.push(prisma.systemSetting.upsert({
      where: { settingKey: 'NTPC_LOGO_URL' },
      update: { settingValue: body.ntpcLogoUrl },
      create: { settingKey: 'NTPC_LOGO_URL', settingValue: body.ntpcLogoUrl }
    }));
  }
  
  if (body.heroBannerUrl !== undefined) {
    updates.push(prisma.systemSetting.upsert({
      where: { settingKey: 'HERO_BANNER_URL' },
      update: { settingValue: body.heroBannerUrl },
      create: { settingKey: 'HERO_BANNER_URL', settingValue: body.heroBannerUrl }
    }));
  }
  
  await Promise.all(updates);
  
  res.json({ success: true, message: 'Settings updated successfully' });
};
