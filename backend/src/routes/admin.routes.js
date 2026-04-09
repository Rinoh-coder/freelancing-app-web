import { Router } from 'express';
import {
  adminDeleteMission,
  adminDeleteUser,
  adminGetClientById,
  adminGetConversationById,
  adminGetFreelancerById,
  adminGetMissionById,
  adminGetUserById,
  adminListClients,
  adminListConversations,
  adminListFreelancers,
  adminListMissions,
  adminListLogs,
  adminListReports,
  adminListUsers,
  adminGetStats,
  adminSendMessage,
  adminSetConversationBlock,
  adminSetConversationVisibility,
  adminUpdateReport,
  adminUpdateUserStatus,
} from '../controllers/admin.controller.js';
import { adminNewsRouter } from './news.routes.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { adminSchemas } from '../validators/admin.validators.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRoles('admin'));
adminRouter.get('/users', asyncHandler(adminListUsers));
adminRouter.get('/users/:id', asyncHandler(adminGetUserById));
adminRouter.put('/users/:id/status', validateBody(adminSchemas.updateUserStatus), asyncHandler(adminUpdateUserStatus));
adminRouter.delete('/users/:id', asyncHandler(adminDeleteUser));
adminRouter.post('/messages', validateBody(adminSchemas.sendMessage), asyncHandler(adminSendMessage));
adminRouter.get('/freelancers', asyncHandler(adminListFreelancers));
adminRouter.get('/freelancers/:id', asyncHandler(adminGetFreelancerById));
adminRouter.get('/clients', asyncHandler(adminListClients));
adminRouter.get('/clients/:id', asyncHandler(adminGetClientById));
adminRouter.get('/missions', asyncHandler(adminListMissions));
adminRouter.get('/missions/:id', asyncHandler(adminGetMissionById));
adminRouter.get('/conversations', asyncHandler(adminListConversations));
adminRouter.get('/conversations/:id', asyncHandler(adminGetConversationById));
adminRouter.put('/conversations/:id/block', validateBody(adminSchemas.updateConversationBlock), asyncHandler(adminSetConversationBlock));
adminRouter.put('/conversations/:id/visibility', validateBody(adminSchemas.updateConversationVisibility), asyncHandler(adminSetConversationVisibility));
adminRouter.get('/stats', asyncHandler(adminGetStats));
adminRouter.get('/reports', asyncHandler(adminListReports));
adminRouter.put('/reports/:id', validateBody(adminSchemas.updateReport), asyncHandler(adminUpdateReport));
adminRouter.delete('/missions/:id', asyncHandler(adminDeleteMission));
adminRouter.get('/logs', asyncHandler(adminListLogs));
adminRouter.use('/news', adminNewsRouter);
