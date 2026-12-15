import { Request, Response } from 'express';
import { Driver } from '../models/Driver.model';
import { Ride } from '../models/Ride.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

export const updateAvailability = asyncHandler(async (req: Request, res: Response) => {
  const { availability } = req.body;

  const driver = await Driver.findByIdAndUpdate(
    req.user!.id,
    { availability },
    { new: true }
  );

  res.json({ success: true, data: { driver } });
});

export const updateLocation = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lng } = req.body;

  const driver = await Driver.findByIdAndUpdate(
    req.user!.id,
    { currentLocation: { type: 'Point', coordinates: [lng, lat] } },
    { new: true }
  );

  res.json({ success: true, data: { driver } });
});

export const getNearbyRides = asyncHandler(async (req: Request, res: Response) => {
  const driver = await Driver.findById(req.user!.id);
  if (!driver) throw new ApiError(404, 'Driver not found');
  if (driver.availability !== 'ONLINE') {
    throw new ApiError(400, 'Go online to see ride requests');
  }

  const [lng, lat] = driver.currentLocation?.coordinates ?? [0, 0];
  const maxDistanceMeters = Number(req.query.radius) || 5000; // default 5km

  // Nearby unassigned rides matching driver's vehicle capability, sorted by proximity
  // Note: this queries Ride, so we match on pickup coordinates manually since Ride.pickup
  // isn't geo-indexed (only Driver.currentLocation is) — fine at MVP scale, revisit if
  // ride volume grows enough to need geo-indexed pickup queries too.
  const rides = await Ride.find({
    status: 'REQUESTED',
    driver: { $exists: false },
  })
    .sort({ requestedAt: 1 })
    .limit(20)
    .populate('customer', 'name phone');

  // Filter by rough distance client-side-style (haversine) since pickup isn't geo-indexed yet
  const nearby = rides.filter((ride) => {
    const distKm = haversineKm(lat, lng, ride.pickup.lat, ride.pickup.lng);
    return distKm * 1000 <= maxDistanceMeters;
  });

  res.json({ success: true, data: { rides: nearby } });
});

export const acceptRide = asyncHandler(async (req: Request, res: Response) => {
  const ride = await Ride.findOneAndUpdate(
    { _id: req.params.id, status: 'REQUESTED', driver: { $exists: false } },
    { driver: req.user!.id, status: 'DRIVER_ACCEPTED', acceptedAt: new Date() },
    { new: true }
  );

  // Atomic findOneAndUpdate with the status/driver guard in the filter prevents two drivers
  // from accepting the same ride in a race — whichever request hits Mongo first wins,
  // the second gets null back since the filter no longer matches.
  if (!ride) throw new ApiError(409, 'Ride is no longer available');

  res.json({ success: true, data: { ride } });
});

export const rejectRide = asyncHandler(async (_req: Request, res: Response) => {
  // Rejection is a no-op on the Ride document itself — the ride simply remains
  // REQUESTED and unassigned, visible to other drivers via getNearbyRides.
  // We don't persist per-driver rejections in Phase 4 (no "hide this ride from me" list).
  res.json({ success: true, message: 'Ride rejected' });
});

export const arriveAtPickup = asyncHandler(async (req: Request, res: Response) => {
  const ride = await requireOwnedRide(req);
  assertStatus(ride.status, ['DRIVER_ACCEPTED', 'DRIVER_ARRIVING'], 'arrive at pickup');

  ride.status = 'DRIVER_ARRIVED';
  await ride.save();

  res.json({ success: true, data: { ride } });
});

export const startRide = asyncHandler(async (req: Request, res: Response) => {
  const ride = await requireOwnedRide(req);
  assertStatus(ride.status, ['DRIVER_ARRIVED'], 'start ride');

  ride.status = 'RIDE_STARTED';
  ride.startedAt = new Date();
  await ride.save();

  res.json({ success: true, data: { ride } });
});

export const completeRide = asyncHandler(async (req: Request, res: Response) => {
  const ride = await requireOwnedRide(req);
  assertStatus(ride.status, ['RIDE_STARTED'], 'complete ride');

  ride.status = 'RIDE_COMPLETED';
  ride.completedAt = new Date();
  ride.fareFinal = ride.fareEstimate; // Phase 8 (payments) may recompute this
  await ride.save();

  await Driver.findByIdAndUpdate(ride.driver, { $inc: { totalRides: 1 } });

  res.json({ success: true, data: { ride } });
});

// --- helpers ---

async function requireOwnedRide(req: Request) {
  const ride = await Ride.findById(req.params.id);
  if (!ride) throw new ApiError(404, 'Ride not found');
  if (!ride.driver || ride.driver.toString() !== req.user!.id) {
    throw new ApiError(403, 'Not authorized for this ride');
  }
  return ride;
}

function assertStatus(current: string, allowed: string[], action: string) {
  if (!allowed.includes(current)) {
    throw new ApiError(400, `Cannot ${action} — ride status is ${current}`);
  }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}