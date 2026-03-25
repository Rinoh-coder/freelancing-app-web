import { sendCreated, sendSuccess } from '../utils/responses.js';
import { applicationService } from '../services/application.service.js';

export const createApplication = async (req, res) => {
  return sendCreated(res, {
    message: 'Application created successfully',
    data: await applicationService.create(req.auth.userId, req.body.mission_id),
  });
};

export const updateApplication = async (req, res) => {
  return sendSuccess(res, {
    message: 'Application updated successfully',
    data: await applicationService.update(req.auth.userId, Number(req.params.id), req.body.statut),
  });
};
