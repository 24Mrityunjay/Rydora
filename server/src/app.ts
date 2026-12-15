import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { errorHandler } from './middlewares/errorHandler';
import { notFound } from './middlewares/notFound';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import cookieParser from 'cookie-parser';
import driverAuthRoutes from './routes/driverAuth.routes';
import rideRoutes from './routes/ride.routes';
import driverRoutes from './routes/driver.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
  })
);

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// routes will be mounted here in Phase 2 (app.use('/api/auth', authRoutes))
// after app.use(express.json())
app.use(cookieParser());
app.use('/api/auth', authRoutes);
app.use('/api/driver-auth', driverAuthRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/driver', driverRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;