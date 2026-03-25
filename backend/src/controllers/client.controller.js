import { sendSuccess } from '../utils/responses.js';
import { clientService } from '../services/domain.service.js';

export const getMyClientProfile = async (req, res) => {
  return sendSuccess(res, {
    message: 'Client profile retrieved successfully',
    data: await clientService.getMyProfile(req.auth.userId),
  });
};

export const updateMyClientProfile = async (req, res) => {
  return sendSuccess(res, {
    message: 'Client profile updated successfully',
    data: await clientService.updateMyProfile(req.auth.userId, req.body),
  });
};

export const listVisibleClients = async (_req, res) => {
  return sendSuccess(res, {
    message: 'Visible clients retrieved successfully',
    data: await clientService.listVisibleInNews(),
  });
};
