import { badRequest } from '../utils/errors.js';
import { authService } from '../services/auth.service.js';

export async function requireAuth(req, _res, next) {
  const authorization = req.headers.authorization || '';

  if (!authorization.startsWith('Bearer ')) {
    return next(badRequest('Bearer token required'));
  }

  try {
    const token = authorization.slice(7).trim();
    const user = await authService.getUserFromToken(token);
    req.auth = { userId: user.id, roles: user.roles, token, user };
    next();
  } catch (error) {
    next(error);
  }
}
