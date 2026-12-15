import { Router } from 'express';
import { createRide, getRide, getRideHistory, cancelRide, previewFare } from '../controllers/ride.controller';
import { validate } from '../middlewares/validate';
import { createRideSchema, cancelRideSchema, previewFareSchema } from '../validators/ride.validator';
import { authenticate } from '../middlewares/authenticate';
import { authorize } from '../middlewares/authorize';
import { rateRide } from '../controllers/ride.controller';
import { rateRideSchema } from '../validators/ride.validator';

const router = Router();

router.use(authenticate, authorize('CUSTOMER'));
router.post('/estimate', validate(previewFareSchema), previewFare);
router.post('/', validate(createRideSchema), createRide);
router.get('/history', getRideHistory);
router.get('/:id', getRide);
router.patch('/:id/cancel', validate(cancelRideSchema), cancelRide);
router.post('/:id/rating', validate(rateRideSchema), rateRide);

export default router;