import { sendCreated, sendSuccess } from '../utils/responses.js';

export const uploadFile = async (req, res) => {
  return sendCreated(res, {
    message: 'File metadata registered successfully',
    data: req.body,
  });
};

export const deleteFile = async (req, res) => {
  return sendSuccess(res, {
    message: 'File deleted successfully',
    data: { id: Number(req.params.id) },
  });
};
