import { Router } from 'express';
import {
  createPayment,
  downloadPaymentReceipt,
  getMyWallet,
  getPaymentById,
  listPayments,
  listTransactions,
  topUpWallet,
  withdrawWallet,
  updatePaymentStatus,
} from '../controllers/payment.controller.js';
import { requireAuth } from '../middlewares/require-auth.js';
import { validateBody } from '../middlewares/validate-body.js';
import { asyncHandler } from '../utils/async-handler.js';
import { paymentSchemas } from '../validators/payment.validators.js';

export const paymentRouter = Router();

paymentRouter.use(requireAuth);
paymentRouter.get('/wallet/me', asyncHandler(getMyWallet));
paymentRouter.post('/wallet/topup', validateBody(paymentSchemas.topup), asyncHandler(topUpWallet));
paymentRouter.post('/wallet/withdraw', validateBody(paymentSchemas.withdraw), asyncHandler(withdrawWallet));
paymentRouter.get('/', asyncHandler(listPayments));
paymentRouter.get('/transactions', asyncHandler(listTransactions));
paymentRouter.post('/', validateBody(paymentSchemas.create), asyncHandler(createPayment));
paymentRouter.get('/:id', asyncHandler(getPaymentById));
paymentRouter.get('/:id/receipt', asyncHandler(downloadPaymentReceipt));
paymentRouter.put('/:id/status', validateBody(paymentSchemas.updateStatus), asyncHandler(updatePaymentStatus));
