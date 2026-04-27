import { Router } from 'express';
import { adminCreateNews, adminDeleteNews, adminListNews, adminUpdateNews, getNewsById, listNews } from '../controllers/news.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { newsSchemas } from '../validators/news.validators.js';

export const newsRouter = Router();
export const adminNewsRouter = Router();

newsRouter.use(requireAuth);
newsRouter.get('/', asyncHandler(listNews));
newsRouter.get('/:id', asyncHandler(getNewsById));

adminNewsRouter.use(requireAuth, requireRoles('admin'));
adminNewsRouter.get('/', asyncHandler(adminListNews));
adminNewsRouter.post('/', validateBody(newsSchemas.create), asyncHandler(adminCreateNews));
adminNewsRouter.put('/:id', validateBody(newsSchemas.update), asyncHandler(adminUpdateNews));
adminNewsRouter.delete('/:id', asyncHandler(adminDeleteNews));
