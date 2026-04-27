export function requestLogger(req, _res, next) {
  req.requestMeta = {
    receivedAt: new Date().toISOString(),
    method: req.method,
    path: req.originalUrl,
  };

  next();
}
