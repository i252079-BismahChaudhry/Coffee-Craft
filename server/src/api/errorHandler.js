// JSON error responses: { "error": { "code", "message" } } (ADR-005 Amendment 2, rules 5 and 9).
// Details and stack traces are only logged on the server.

export function apiNotFound(req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'The requested resource was not found.' } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  if (error.status === 400 || error.type === 'entity.parse.failed') {
    const message = error.name === 'BadRequestError' ? error.message : 'The request is not valid.';
    res.status(400).json({ error: { code: 'BAD_REQUEST', message } });
    return;
  }

  console.error(error);
  res.status(500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong on the server.' } });
}
