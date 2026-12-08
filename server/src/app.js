import express from 'express';
import cookieParser from 'cookie-parser';
import { configureSecurityMiddleware } from './middleware/security.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { UPLOADS_DIR } from './middleware/upload.js';
import authRoutes from './routes/authRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import aboutRoutes from './routes/aboutRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

export function createApp() {
  const app = express();

  // Render terminates HTTPS at its proxy; trust it so req.secure / req.ip are correct.
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  configureSecurityMiddleware(app);

  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/upload', uploadRoutes);
  app.use('/api/about', aboutRoutes);
  app.use('/api/skills', skillRoutes);
  app.use('/api/services', serviceRoutes);
  app.use('/api/projects', projectRoutes);
  app.use('/api/contact', contactRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
