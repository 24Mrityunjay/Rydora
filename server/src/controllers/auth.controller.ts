import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../services/token.service';
import { env } from '../config/env';

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7d, keep aligned with JWT_REFRESH_EXPIRES
  path: '/api/auth/refresh',
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, phone, password } = req.body;

  const existing = await User.findOne({ $or: [{ email }, { phone }] });
  if (existing) throw new ApiError(409, 'Email or phone already registered');

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, phone, password: hashedPassword });

  const payload = { id: user.id, role: user.role, type: 'user' as const };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
  res.status(201).json({
    success: true,
      data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, accessToken }, refreshToken
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new ApiError(401, 'Invalid credentials');
  if (!user.isActive) throw new ApiError(403, 'Account suspended');

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');

  const payload = { id: user.id, role: user.role, type: 'user' as const };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
  res.json({
    success: true,
    data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, accessToken, refreshToken },
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  // req.user is attached by the `authenticate` middleware
  const user = await User.findById(req.user!.id);
  if (!user) throw new ApiError(404, 'User not found');

  res.json({ success: true, data: { user } });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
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

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
  res.json({ success: true, message: 'Logged out' });
});

export const refreshMobile = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(401, 'No refresh token provided');

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const accessToken = generateAccessToken({ id: payload.id, role: payload.role, type: payload.type });
  res.json({ success: true, data: { accessToken } });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, phone, savedLocations } = req.body;

  const user = await User.findByIdAndUpdate(
    req.user!.id,
    { ...(name && { name }), ...(phone && { phone }), ...(savedLocations && { savedLocations }) },
    { new: true, runValidators: true }
  );

  if (!user) throw new ApiError(404, 'User not found');

  res.json({ success: true, data: { user } });
});