import { Router } from 'express';
import { createApplication, updateApplication } from '../controllers/application.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { applicationSchemas } from '../validators/application.validators.js';

export const applicationRouter = Router();

applicationRouter.use(requireAuth);
applicationRouter.post('/', requireRoles('freelance'), validateBody(applicationSchemas.create), asyncHandler(createApplication));
applicationRouter.put('/:id', requireRoles('client', 'freelance'), validateBody(applicationSchemas.update), asyncHandler(updateApplication));
