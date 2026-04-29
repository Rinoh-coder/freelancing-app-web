import { sendCreated, sendSuccess } from '../utils/responses.js';
import { paymentService } from '../services/payment.service.js';

export const getMyWallet = async (req, res) => {
  return sendSuccess(res, {
    message: 'Wallet retrieved successfully',
    data: await paymentService.getWalletOverview(req.auth.userId),
  });
};

export const topUpWallet = async (req, res) => {
  return sendSuccess(res, {
    message: 'Wallet topped up successfully',
    data: await paymentService.topUp(req.auth.userId, req.body),
  });
};

export const withdrawWallet = async (req, res) => {
  return sendSuccess(res, {
    message: 'Wallet withdrawal simulated successfully',
    data: await paymentService.withdraw(req.auth.userId, req.body),
  });
};

export const listPayments = async (req, res) => {
  return sendSuccess(res, {
    message: 'Payments retrieved successfully',
    data: await paymentService.listPayments(req.auth.userId, req.query),
  });
};

export const listTransactions = async (req, res) => {
  return sendSuccess(res, {
    message: 'Transactions retrieved successfully',
    data: await paymentService.listTransactions(req.auth.userId, req.query),
  });
};

export const createPayment = async (req, res) => {
  return sendCreated(res, {
    message: 'Payment created successfully',
    data: await paymentService.createPayment(req.auth.userId, req.body),
  });
};

export const getPaymentById = async (req, res) => {
  return sendSuccess(res, {
    message: 'Payment retrieved successfully',
    data: await paymentService.getPaymentById(req.auth.userId, req.params.id),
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

export const downloadPaymentReceipt = async (req, res) => {
  const receipt = await paymentService.getPaymentReceipt(req.auth.userId, req.params.id);
  res.setHeader('Content-Type', receipt.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename="${receipt.filename}"`);
  res.send(receipt.content);
};
