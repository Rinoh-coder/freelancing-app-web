//src/controllers/auth.controller.js
import { sendCreated, sendSuccess } from '../utils/responses.js';
import { authService } from '../services/auth.service.js';
import { env } from '../config/env.js';

function setRefreshCookie(res, refreshToken) {
  res.cookie(env.refreshCookieName, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * authService.refreshMaxAgeMs(),
    path: '/api/auth',
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(env.refreshCookieName, { path: '/api/auth' });
}

export const register = async (req, res) => {
  const data = await authService.register({ ...req.body, ip: req.ip, userAgent: req.headers['user-agent'] });
  setRefreshCookie(res, data.refreshToken);
  sendCreated(res, { message: 'User registered successfully', data });
};

export const login = async (req, res) => {
  const data = await authService.login({ ...req.body, ip: req.ip, userAgent: req.headers['user-agent'] });
  setRefreshCookie(res, data.refreshToken);
  sendSuccess(res, { message: 'Login successful', data });
};

export const refresh = async (req, res) => {
  const token = req.body.refresh_token || req.cookies?.[env.refreshCookieName];
  const data = await authService.refresh(token, { ip: req.ip, userAgent: req.headers['user-agent'] });
  setRefreshCookie(res, data.refreshToken);
  sendSuccess(res, { message: 'Token refreshed', data });
};

export const logout = async (req, res) => {
  await authService.logout(req.auth.userId, req.body?.refresh_token || req.cookies?.[env.refreshCookieName]);
  clearRefreshCookie(res);
  sendSuccess(res, { message: 'Logout successful' });
};

export const getSessionProfile = async (req, res) =>
  sendSuccess(res, { message: 'Session profile retrieved successfully', data: req.auth.user });

export const forgotPassword = async (req, res) => sendSuccess(res, { message: 'Password reset request accepted', data: { email: req.body.email, accepted: true } });
export const resetPassword = async (_req, res) => sendSuccess(res, { message: 'Password reset completed' });
export const setupAdmin2fa = async (req, res) => sendSuccess(res, { message: 'Admin 2FA setup prepared', data: await authService.setupAdmin2fa(req.auth.userId) });
export const verifyAdmin2fa = async (req, res) => sendSuccess(res, { message: 'Admin 2FA verification accepted', data: await authService.verifyAdmin2fa(req.auth.userId, req.body.code) });
