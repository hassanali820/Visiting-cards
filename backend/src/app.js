import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { authRouter } from './routes/auth.routes.js';
import { employeeRouter } from './routes/employee.routes.js';
import { publicRouter } from './routes/public.routes.js';
import { uploadRouter } from './routes/upload.routes.js';
import { errorHandler, notFound } from './middleware/error.js';

export const app = express();

app.set('trust proxy', env.trustProxyHops);
app.disable('x-powered-by');

app.use(helmet());
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

if (env.corsOrigin) {
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
}

app.use((req, res, next) => {
  if (req.path === '/api/health') return next();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode}`);
  });
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ success: true, message: 'ok' });
  } catch (error) {
    console.error(error);
    res.status(503).json({ success: false, message: 'database unavailable' });
  }
});

app.use('/api/auth', authRouter);
app.use('/api/employees', employeeRouter);
app.use('/api/public', publicRouter);
app.use('/api/uploads', uploadRouter);
app.use('/api', notFound);
app.use(errorHandler);
