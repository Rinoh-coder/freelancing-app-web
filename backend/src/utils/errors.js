export class AppError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

export function notFound(message = 'Resource not found') {
  return new AppError(message, 404);
}

export function badRequest(message = 'Invalid request payload', details = null) {
  return new AppError(message, 400, details);
}

export function unauthorized(message = 'Authentication required') {
  return new AppError(message, 401);
}

export function forbidden(message = 'Access denied') {
  return new AppError(message, 403);
}
