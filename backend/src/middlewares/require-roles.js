import { forbidden } from '../utils/errors.js';

export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    const roles = req.auth?.roles || [];
    const isAllowed = allowedRoles.some((role) => roles.includes(role));

    if (!isAllowed) {
      return next(forbidden('Insufficient role permissions'));
    }

    next();
  };
}
