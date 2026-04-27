import { Router } from 'express';
import { addCurrentUserRole, getCurrentUser, getUserById, listMyFollows, toggleMyFollow, updateCurrentUser } from '../controllers/user.controller.js';
import { listUserReviews } from '../controllers/review.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { userSchemas } from '../validators/user.validators.js';

export const userRouter = Router();

userRouter.use(requireAuth);
userRouter.get('/me', asyncHandler(getCurrentUser));
userRouter.put('/me', validateBody(userSchemas.updateProfile), asyncHandler(updateCurrentUser));
userRouter.post('/me/roles', validateBody(userSchemas.addRole), asyncHandler(addCurrentUserRole));
userRouter.get('/me/follows', asyncHandler(listMyFollows));
userRouter.post('/me/follows/toggle', validateBody(userSchemas.toggleFollow), asyncHandler(toggleMyFollow));
userRouter.get('/:id/reviews', asyncHandler(listUserReviews));
userRouter.get('/:id', asyncHandler(getUserById));
