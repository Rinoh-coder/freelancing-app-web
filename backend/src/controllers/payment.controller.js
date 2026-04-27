import { sendCreated, sendSuccess } from '../utils/responses.js';

export const listPayments = async (_req, res) => {
  return sendSuccess(res, {
    message: 'Payments retrieved successfully',
    data: { items: [] },
  });
};

export const createPayment = async (req, res) => {
  return sendCreated(res, {
    message: 'Payment created successfully',
    data: req.body,
  });
};

export const getPaymentById = async (req, res) => {
  return sendSuccess(res, {
    message: 'Payment retrieved successfully',
    data: { id: Number(req.params.id) },
  });
};

export const updatePaymentStatus = async (req, res) => {
  return sendSuccess(res, {
    message: 'Payment status updated successfully',
    data: {
      id: Number(req.params.id),
      ...req.body,
    },
  });
};
