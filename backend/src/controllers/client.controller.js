import { sendSuccess } from '../utils/responses.js';

export const getMyClientProfile = async (_req, res) => {
  return sendSuccess(res, {
    message: 'Client profile retrieved successfully',
  });
};

export const updateMyClientProfile = async (req, res) => {
  return sendSuccess(res, {
    message: 'Client profile updated successfully',
    data: req.body,
  });
};
