import { Router } from 'express';
import { deleteFile, uploadFile } from '../controllers/file.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { fileSchemas } from '../validators/file.validators.js';

export const fileRouter = Router();

fileRouter.use(requireAuth);
fileRouter.post('/', validateBody(fileSchemas.upload), asyncHandler(uploadFile));
fileRouter.delete('/:id', asyncHandler(deleteFile));
