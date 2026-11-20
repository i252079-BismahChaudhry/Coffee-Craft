// Error responses: { "error": { "code", "message" } } (ADR-005 Amendment 2, rules 5 and 9).
// Details and stack traces are only logged on the server.

export function sendError(res, status, code, message) {
  res.status(status).json({ error: { code, message } });
}

// Unknown /api/... path.
export function notFoundHandler(req, res) {
  sendError(res, 404, 'NOT_FOUND', 'Not found.');
}

// eslint-disable-next-line no-unused-vars -- Express needs four arguments to treat this as an error handler.
export function errorHandler(error, req, res, next) {
  if (error.type === 'entity.parse.failed') {
    sendError(res, 400, 'BAD_REQUEST', 'The request body is not valid JSON.');
    return;
  }
  if (error.status === 400) {
    const message = error.name === 'BadRequestError' ? error.message : 'The request is not valid.';
    sendError(res, 400, 'BAD_REQUEST', message);
    return;
  }
  console.error(error);
  sendError(res, 500, 'SERVER_ERROR', 'Something went wrong on the server.');
}
