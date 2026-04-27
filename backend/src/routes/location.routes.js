import { Router } from 'express';
import { getMyLocation, updateMyLocation } from '../controllers/location.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { locationSchemas } from '../validators/location.validators.js';

export const locationRouter = Router();

locationRouter.use(requireAuth);
locationRouter.get('/me', asyncHandler(getMyLocation));
locationRouter.put('/me', validateBody(locationSchemas.updateLocation), asyncHandler(updateMyLocation));
