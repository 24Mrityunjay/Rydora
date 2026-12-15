import { Request, Response, NextFunction } from 'express';
import { Driver } from '../models/Driver.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

export const requireApprovedDriver = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const driver = await Driver.findById(req.user!.id);
    if (!driver) throw new ApiError(404, 'Driver not found');
    if (driver.status !== 'APPROVED') {
      throw new ApiError(403, `Driver status is ${driver.status}, approval required`);
    }
    next();
  }
);