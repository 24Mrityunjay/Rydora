import { Router } from 'express';
import { registerDriver, loginDriver, meDriver, refreshDriver, logoutDriver } from '../controllers/driverAuth.controller';
import { validate } from '../middlewares/validate';
import { driverRegisterSchema, loginSchema } from '../validators/auth.validator';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/register', validate(driverRegisterSchema), registerDriver);
router.post('/login', validate(loginSchema), loginDriver);
router.post('/refresh', refreshDriver);
router.post('/logout', logoutDriver);
router.get('/me', authenticate, meDriver);

export default router;