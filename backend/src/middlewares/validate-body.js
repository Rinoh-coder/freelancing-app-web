import { badRequest } from '../utils/errors.js';

function ensureObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function validateBody(schema) {
  return (req, _res, next) => {
    const errors = [];

    if (!ensureObject(req.body)) {
      return next(badRequest('Request body must be a JSON object'));
    }

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];
      const exists = value !== undefined && value !== null && value !== '';

      if (rules.required && !exists) {
        errors.push(`${field} is required`);
        continue;
      }

      if (!exists) {
        continue;
      }

      if (rules.type === 'string' && typeof value !== 'string') {
        errors.push(`${field} must be a string`);
      }

      if (rules.type === 'number' && typeof value !== 'number') {
        errors.push(`${field} must be a number`);
      }

      if (rules.type === 'boolean' && typeof value !== 'boolean') {
        errors.push(`${field} must be a boolean`);
      }

      if (rules.type === 'array' && !Array.isArray(value)) {
        errors.push(`${field} must be an array`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        errors.push(`${field} must be one of: ${rules.enum.join(', ')}`);
      }

      if (rules.minLength && typeof value === 'string' && value.trim().length < rules.minLength) {
        errors.push(`${field} must contain at least ${rules.minLength} characters`);
      }
    }

    if (errors.length > 0) {
      return next(badRequest('Validation failed', errors));
    }

    next();
  };
}
