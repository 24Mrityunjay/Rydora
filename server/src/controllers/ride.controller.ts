import { Request, Response } from 'express';
import { Ride } from '../models/Ride.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';
import { estimateFare } from '../services/fare.service';
import { Rating } from '../models/Rating.model';
import { recomputeDriverRating } from '../services/rating.service';

export const createRide = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleType, pickup, destination, distanceKm, durationMin } = req.body;

  const fareEstimate = await estimateFare({ vehicleType, distanceKm, durationMin });

  const ride = await Ride.create({
    customer: req.user!.id,
    vehicleType,
    pickup,
    destination,
    distanceKm,
    durationMin,
    fareEstimate,
    status: 'REQUESTED',
  });

  res.status(201).json({ success: true, data: { ride } });
});

export const getRide = asyncHandler(async (req: Request, res: Response) => {
  const ride = await Ride.findById(req.params.id)
    .populate('customer', 'name phone')
    .populate('driver', 'name phone rating');

  if (!ride) throw new ApiError(404, 'Ride not found');
  if (!ride.customer) throw new ApiError(404, 'Ride not found');

  if (ride.customer._id.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to view this ride');
  }

  res.json({ success: true, data: { ride } });
});

export const getRideHistory = asyncHandler(async (req: Request, res: Response) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);

  const [rides, total] = await Promise.all([
    Ride.find({ customer: req.user!.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('driver', 'name phone rating'),
    Ride.countDocuments({ customer: req.user!.id }),
  ]);

  res.json({
    success: true,
    data: { rides, pagination: { page, limit, total, pages: Math.ceil(total / limit) } },
  });
});

export const cancelRide = asyncHandler(async (req: Request, res: Response) => {
  const ride = await Ride.findById(req.params.id);
  if (!ride) throw new ApiError(404, 'Ride not found');

  if (ride.customer.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to cancel this ride');
  }

  const nonCancellableStates = ['RIDE_COMPLETED', 'CANCELLED', 'RIDE_STARTED'];
  if (nonCancellableStates.includes(ride.status)) {
    throw new ApiError(400, `Cannot cancel a ride with status ${ride.status}`);
  }

  ride.status = 'CANCELLED';
  ride.cancelledBy = 'CUSTOMER';
  ride.cancelReason = req.body.reason;
  await ride.save();

  res.json({ success: true, data: { ride } });
});

export const previewFare = asyncHandler(async (req: Request, res: Response) => {
  const { vehicleType, distanceKm, durationMin } = req.body;
  const fareEstimate = await estimateFare({ vehicleType, distanceKm, durationMin });
  res.json({ success: true, data: { fareEstimate } });
});

export const rateRide = asyncHandler(async (req: Request, res: Response) => {
  const { rating, review } = req.body;

  const ride = await Ride.findById(req.params.id);
  if (!ride) throw new ApiError(404, 'Ride not found');

  if (ride.customer.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized to rate this ride');
  }
  if (ride.status !== 'RIDE_COMPLETED') {
    throw new ApiError(400, 'Only completed rides can be rated');
  }
  if (!ride.driver) {
    throw new ApiError(400, 'This ride has no driver to rate');
  }
  if (ride.rating) {
    throw new ApiError(409, 'Ride already rated');
  }

  let created;
  try {
    created = await Rating.create({
      ride: ride._id,
      customer: ride.customer,
      driver: ride.driver,
      rating,
      review,
    });
  } catch (err: any) {
    // unique index on `ride` catches a concurrent double-submit
    if (err.code === 11000) throw new ApiError(409, 'Ride already rated');
    throw err;
  }

  ride.rating = created._id;
  await ride.save();
  await recomputeDriverRating(ride.driver);

  res.status(201).json({ success: true, data: { rating: created } });
});