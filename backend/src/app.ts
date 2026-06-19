import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

import { config } from './config';
import { connectDatabase } from './config/database';
import { errorHandler, notFound } from './middlewares/errorHandler';
import { requestLogger } from './middlewares/auditLog';
import { logger } from './utils/logger';

// Routes
import authRoutes from './routes/auth.routes';
import settingsRoutes from './routes/settings.routes';
import employeeRoutes from './routes/employee.routes';
import computerRoutes from './routes/computer.routes';
import printerRoutes from './routes/printer.routes';
import networkRoutes from './routes/network.routes';
import upsRoutes from './routes/ups.routes';
import cctvRoutes from './routes/cctv.routes';
import otherRoutes from './routes/other.routes';
import issueRoutes from './routes/issue.routes';
import stockRoutes from './routes/stock.routes';
import sundryRoutes from './routes/sundry.routes';
import reportRoutes from './routes/report.routes';
import assetReportRoutes from './routes/assetReport.routes';
import vendorRoutes from './routes/vendor.routes';
import auditRoutes from './routes/audit.routes';
import systemRoutes from './routes/system.routes';

const app = express();

// ─── Security ────────────────────────────────
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Rate Limiting ────────────────────────────
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { success: false, message: 'Too many login attempts. Please try again in 15 minutes.' },
});
app.use('/api/auth/login', authLimiter);

// ─── Parsing ──────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Logging ──────────────────────────────────
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
app.use(requestLogger);

// ─── Static Uploads ───────────────────────────
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

// ─── Health Check ─────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'NTPC Asset Management API is running', timestamp: new Date() });
});

// ─── API Routes ───────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/computers', computerRoutes);
app.use('/api/printers', printerRoutes);
app.use('/api/network', networkRoutes);
app.use('/api/ups', upsRoutes);
app.use('/api/cctv', cctvRoutes);
app.use('/api/other', otherRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/sundry', sundryRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/asset-report', assetReportRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/system', systemRoutes);

// React Production Build
const frontendPath = path.join(process.cwd(), "frontend-dist");

app.use(express.static(frontendPath));

app.get(/^\/(?!api).*/, (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

// ─── Error Handling ───────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Bootstrap ────────────────────────────────
const bootstrap = async (): Promise<void> => {
  await connectDatabase();

  try {
    const dbUrl = process.env.DATABASE_URL || 'Not Set';
    const cleanUrl = dbUrl.replace(/:[^:@]+@/, ':****@');
    logger.info(`🗄️  Database configured to: ${cleanUrl}`);
  } catch (err) {}

  app.listen(config.port, () => {
    logger.info(`🚀 NTPC Asset Management Server running on port ${config.port}`);
    logger.info(`📊 Environment: ${config.nodeEnv}`);
    logger.info(`🔗 API: http://localhost:${config.port}/api`);
    logger.info(`🏥 Health: http://localhost:${config.port}/api/health`);
  });
};

bootstrap().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});

export default app;
