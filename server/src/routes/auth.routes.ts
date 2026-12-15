import { Router } from 'express';
import { register, login, me, refresh, logout, refreshMobile, updateProfile } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate';
import { registerSchema, loginSchema, updateProfileSchema } from '../validators/auth.validator';
import { authenticate } from '../middlewares/authenticate';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authenticate, me);
router.post('/refresh-mobile', refreshMobile);
router.patch('/profile', authenticate, validate(updateProfileSchema), updateProfile)

export default router;