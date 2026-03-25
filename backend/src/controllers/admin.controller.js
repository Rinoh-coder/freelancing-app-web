import { sendCreated, sendSuccess } from '../utils/responses.js';

export const adminListUsers = async (req, res) => {
  return sendSuccess(res, {
    message: 'Admin users retrieved successfully',
    data: { items: [], filters: req.query },
  });
};

export const adminGetUserById = async (req, res) => {
  return sendSuccess(res, {
    message: 'Admin user retrieved successfully',
    data: { id: Number(req.params.id) },
  });
};

export const adminUpdateUserStatus = async (req, res) => {
  return sendSuccess(res, {
    message: 'User status updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};

export const adminDeleteUser = async (req, res) => {
  return sendSuccess(res, {
    message: 'User deleted successfully',
    data: { id: Number(req.params.id) },
  });
};

export const adminSendMessage = async (req, res) => {
  return sendCreated(res, {
    message: 'Admin message sent successfully',
    data: req.body,
  });
};

export const adminListReports = async (_req, res) => {
  return sendSuccess(res, {
    message: 'Reports retrieved successfully',
    data: { items: [] },
  });
};

export const adminUpdateReport = async (req, res) => {
  return sendSuccess(res, {
    message: 'Report updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};

export const adminDeleteMission = async (req, res) => {
  return sendSuccess(res, {
    message: 'Mission deleted by admin successfully',
    data: { id: Number(req.params.id) },
  });
};

export const adminListLogs = async (req, res) => {
  return sendSuccess(res, {
    message: 'Activity logs retrieved successfully',
    data: { items: [], filters: req.query },
  });
};
