import { Router } from 'express';
import {
  addMissionFiles,
  addMissionParticipants,
  createMission,
  deleteMission,
  getMissionById,
  listMissionApplications,
  listMissionParticipants,
  listMissions,
  updateMission,
  updateMissionStatus,
} from '../controllers/mission.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { requireRoles } from '../middlewares/require-roles.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { missionSchemas } from '../validators/mission.validators.js';

export const missionRouter = Router();

missionRouter.use(requireAuth);
missionRouter.get('/', asyncHandler(listMissions));
missionRouter.post('/', requireRoles('client'), validateBody(missionSchemas.createMission), asyncHandler(createMission));
missionRouter.get('/:id', asyncHandler(getMissionById));
missionRouter.put('/:id', requireRoles('client'), validateBody(missionSchemas.updateMission), asyncHandler(updateMission));
missionRouter.delete('/:id', requireRoles('client'), asyncHandler(deleteMission));
missionRouter.post('/:id/files', requireRoles('client'), asyncHandler(addMissionFiles));
missionRouter.get('/:id/applications', asyncHandler(listMissionApplications));
missionRouter.get('/:id/participants', asyncHandler(listMissionParticipants));
missionRouter.post('/:id/participants', requireRoles('client'), validateBody(missionSchemas.participants), asyncHandler(addMissionParticipants));
missionRouter.put('/:id/status', requireRoles('client'), validateBody(missionSchemas.updateMissionStatus), asyncHandler(updateMissionStatus));
