import { Router } from 'express';
import {
  updateAvailability,
  updateLocation,
  getNearbyRides,
  acceptRide,
  rejectRide,
  arriveAtPickup,
  startRide,
  completeRide,
} from '../controllers/driver.controller';
import { validate } from '../middlewares/validate';
import { updateLocationSchema, availabilitySchema, rejectRideSchema } from '../validators/driver.validator';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { requireApprovedDriver } from '../middlewares/requireApprovedDriver';

const router = Router();

router.use(authenticate, authorize('DRIVER'), requireApprovedDriver);

router.patch('/availability', validate(availabilitySchema), updateAvailability);
router.patch('/location', validate(updateLocationSchema), updateLocation);
router.get('/rides/nearby', getNearbyRides);
router.patch('/rides/:id/accept', acceptRide);
router.patch('/rides/:id/reject', validate(rejectRideSchema), rejectRide);
router.patch('/rides/:id/arrive', arriveAtPickup);
router.patch('/rides/:id/start', startRide);
router.patch('/rides/:id/complete', completeRide);

export default router;