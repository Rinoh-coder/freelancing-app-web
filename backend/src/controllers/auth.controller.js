import { sendCreated, sendSuccess } from '../utils/responses.js';
import { authService } from '../services/auth.service.js';

export const register = async (req, res) => sendCreated(res, { message: 'User registered successfully', data: await authService.register(req.body) });
export const login = async (req, res) => sendSuccess(res, { message: 'Login successful', data: await authService.login(req.body) });
export const logout = async (_req, res) => sendSuccess(res, { message: 'Logout successful' });
export const getSessionProfile = async (req, res) => sendSuccess(res, { message: 'Session profile retrieved successfully', data: await authService.getSessionProfile(req.auth.token) });
export const forgotPassword = async (req, res) => sendSuccess(res, { message: 'Password reset request accepted', data: { email: req.body.email, accepted: true } });
export const resetPassword = async (_req, res) => sendSuccess(res, { message: 'Password reset completed' });
export const setupAdmin2fa = async (req, res) => sendSuccess(res, { message: 'Admin 2FA setup prepared', data: await authService.setupAdmin2fa(req.auth.userId) });
export const verifyAdmin2fa = async (req, res) => sendSuccess(res, { message: 'Admin 2FA verification accepted', data: await authService.verifyAdmin2fa(req.auth.userId, req.body.code) });
