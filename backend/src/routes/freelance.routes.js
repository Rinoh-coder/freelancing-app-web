import { Router } from 'express';
import {
  addFreelancerDomains,
  addFreelancerSkills,
  createPortfolioItem,
  deletePortfolioItem,
  getFreelancerById,
  getMyFreelancerDashboard,
  listFreelancers,
  listFreelancersOnMap,
  togglePortfolioReaction,
  updateMyFreelancerProfile,
  updatePortfolioItem,
} from '../controllers/freelance.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { freelancerSchemas } from '../validators/freelancer.validators.js';

export const freelanceRouter = Router();

freelanceRouter.use(requireAuth);
freelanceRouter.get('/', asyncHandler(listFreelancers));
freelanceRouter.get('/map', asyncHandler(listFreelancersOnMap));
freelanceRouter.get('/me/dashboard', requireRoles('freelance'), asyncHandler(getMyFreelancerDashboard));
freelanceRouter.post('/portfolio/:itemId/reactions', asyncHandler(togglePortfolioReaction));
freelanceRouter.get('/:id', asyncHandler(getFreelancerById));
freelanceRouter.put('/me', requireRoles('freelance'), validateBody(freelancerSchemas.updateProfile), asyncHandler(updateMyFreelancerProfile));
freelanceRouter.post('/me/domains', requireRoles('freelance'), validateBody(freelancerSchemas.domains), asyncHandler(addFreelancerDomains));
freelanceRouter.post('/me/skills', requireRoles('freelance'), validateBody(freelancerSchemas.skills), asyncHandler(addFreelancerSkills));
freelanceRouter.post('/me/portfolio', requireRoles('freelance'), validateBody(freelancerSchemas.portfolioItem), asyncHandler(createPortfolioItem));
freelanceRouter.put('/me/portfolio/:itemId', requireRoles('freelance'), validateBody(freelancerSchemas.portfolioItemUpdate), asyncHandler(updatePortfolioItem));
freelanceRouter.delete('/me/portfolio/:itemId', requireRoles('freelance'), asyncHandler(deletePortfolioItem));
