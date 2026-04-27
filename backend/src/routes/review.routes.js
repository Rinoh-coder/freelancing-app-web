import { Router } from 'express';
import { createReview, updateReview } from '../controllers/review.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { reviewSchemas } from '../validators/review.validators.js';

export const reviewRouter = Router();

reviewRouter.use(requireAuth);
reviewRouter.post('/', validateBody(reviewSchemas.create), asyncHandler(createReview));
reviewRouter.put('/:id', validateBody(reviewSchemas.update), asyncHandler(updateReview));
