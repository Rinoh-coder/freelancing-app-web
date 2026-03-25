import { sendCreated, sendSuccess } from '../utils/responses.js';

export const createApplication = async (req, res) => {
  return sendCreated(res, {
    message: 'Application created successfully',
    data: req.body,
  });
};

export const updateApplication = async (req, res) => {
  return sendSuccess(res, {
    message: 'Application updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};
