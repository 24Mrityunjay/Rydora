import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Driver } from '../models/Driver.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../services/token.service';
import { env } from '../config/env';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/api/driver-auth/refresh',
};

export const registerDriver = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, password } = req.body;

  const existing = await Driver.findOne({ $or: [{ email }, { phone }] });
  if (existing) throw new ApiError(409, 'Email or phone already registered');

  const hashedPassword = await bcrypt.hash(password, 12);
  const driver = await Driver.create({ name, email, phone, password: hashedPassword });

  const payload = { id: driver.id, role: 'DRIVER', type: 'driver' as const };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
  res.status(201).json({
    success: true,
    data: {
      driver: { id: driver.id, name: driver.name, email: driver.email, status: driver.status },
      accessToken,
    },
  });
});

export const loginDriver = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const driver = await Driver.findOne({ email }).select('+password');
  if (!driver) throw new ApiError(401, 'Invalid credentials');
  if (driver.status === 'SUSPENDED') throw new ApiError(403, 'Account suspended');
  if (driver.status === 'REJECTED') throw new ApiError(403, 'Application rejected');

  const isMatch = await bcrypt.compare(password, driver.password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');

  // PENDING_APPROVAL and APPROVED both proceed — status surfaced in response for frontend to gate on
  const payload = { id: driver.id, role: 'DRIVER', type: 'driver' as const };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({
    success: true,
    data: {
      driver: { id: driver.id, name: driver.name, email: driver.email, status: driver.status },
      accessToken,
    },
  });
});

export const meDriver = asyncHandler(async (req: Request, res: Response) => {
  const driver = await Driver.findById(req.user!.id);
  if (!driver) throw new ApiError(404, 'Driver not found');

  res.json({ success: true, data: { driver } });
});

export const refreshDriver = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new ApiError(401, 'No refresh token provided');

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const accessToken = generateAccessToken({ id: payload.id, role: payload.role, type: payload.type });
  res.json({ success: true, data: { accessToken } });
});

export const logoutDriver = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('refreshToken', { path: '/api/driver-auth/refresh' });
  res.json({ success: true, message: 'Logged out' });
});