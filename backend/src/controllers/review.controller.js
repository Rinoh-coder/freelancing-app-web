import { sendCreated, sendSuccess } from '../utils/responses.js';
import { reviewService } from '../services/review.service.js';

export const createReview = async (req, res) => {
  return sendCreated(res, {
    message: 'Review created successfully',
    data: await reviewService.create(req.auth.userId, req.body),
  });
};

export const updateReview = async (req, res) => {
  return sendSuccess(res, {
    message: 'Review updated successfully',
    data: await reviewService.update(req.auth.userId, Number(req.params.id), req.body),
  });
};

export const listUserReviews = async (req, res) => {
  return sendSuccess(res, {
    message: 'User reviews retrieved successfully',
    data: await reviewService.listForUser(Number(req.params.id), req.auth),
  });
};
