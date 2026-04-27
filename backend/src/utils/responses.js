export function sendSuccess(res, payload, status = 200) {
  return res.status(status).json(payload);
}

export function sendCreated(res, payload) {
  return sendSuccess(res, payload, 201);
}

export function sendNoContent(res) {
  return res.status(204).send();
}
