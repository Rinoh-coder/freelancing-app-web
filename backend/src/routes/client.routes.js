import { Router } from 'express';
import { getMyClientProfile, listVisibleClients, updateMyClientProfile } from '../controllers/client.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { clientSchemas } from '../validators/client.validators.js';

export const clientRouter = Router();

clientRouter.use(requireAuth);
clientRouter.get('/visible', asyncHandler(listVisibleClients));
clientRouter.get('/me', requireRoles('client'), asyncHandler(getMyClientProfile));
clientRouter.put('/me', requireRoles('client'), validateBody(clientSchemas.updateProfile), asyncHandler(updateMyClientProfile));
