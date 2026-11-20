// Low-level REST helper: sends the request and returns parsed JSON, or throws ApiError.
// No business logic here (AGENTS.md section 6.1).

export class ApiError extends Error {
  constructor(message, status, code = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 when the server could not be reached
    this.code = code; // error.code from the server body, when there is one
  }
}

// `signal` (optional) cancels the request; a cancelled request rejects with the AbortError itself.
async function requestJson(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(path, {
      method,
      signal,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('The server could not be reached.', 0);
  }

  let responseBody = null;
  try {
    responseBody = await response.json();
  } catch {
    // A body that is not JSON is handled below.
  }

  if (!response.ok) {
    throw new ApiError(
      responseBody?.error?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      responseBody?.error?.code ?? null,
    );
  }
  if (responseBody === null) {
    throw new ApiError('The server sent an unreadable response.', response.status, 'BAD_RESPONSE');
  }
  return responseBody;
}

export function getJson(path, { signal } = {}) {
  return requestJson(path, { signal });
}

export function postJson(path, body, { signal } = {}) {
  return requestJson(path, { method: 'POST', body, signal });
}
