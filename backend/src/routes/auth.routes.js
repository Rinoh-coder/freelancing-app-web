import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  forgotPassword,
  getSessionProfile,
  login,
  logout,
  refresh,
  register,
  resetPassword,
  setupAdmin2fa,
  verifyAdmin2fa,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { authSchemas } from '../validators/auth.validators.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

authRouter.use(authLimiter);

authRouter.post('/register', validateBody(authSchemas.register), asyncHandler(register));
authRouter.post('/login', validateBody(authSchemas.login), asyncHandler(login));
authRouter.post('/refresh', validateBody(authSchemas.refresh), asyncHandler(refresh));
authRouter.post('/logout', requireAuth, asyncHandler(logout));
authRouter.get('/me', requireAuth, asyncHandler(getSessionProfile));
authRouter.post('/forgot-password', sensitiveLimiter, validateBody(authSchemas.forgotPassword), asyncHandler(forgotPassword));
authRouter.post('/reset-password', sensitiveLimiter, validateBody(authSchemas.resetPassword), asyncHandler(resetPassword));
authRouter.post('/admin/2fa/setup', requireAuth, requireRoles('admin'), asyncHandler(setupAdmin2fa));
authRouter.post('/admin/2fa/verify', requireAuth, requireRoles('admin'), validateBody(authSchemas.verify2fa), asyncHandler(verifyAdmin2fa));
