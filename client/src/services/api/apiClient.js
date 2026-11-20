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
export async function getJson(path, { signal } = {}) {
  let response;
  try {
    response = await fetch(path, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new ApiError('The server could not be reached.', 0);
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // A body that is not JSON is handled below.
  }

  if (!response.ok) {
    throw new ApiError(
      body?.error?.message ?? `Request failed with status ${response.status}.`,
      response.status,
      body?.error?.code ?? null,
    );
  }
  if (body === null) {
    throw new ApiError('The server sent an unreadable response.', response.status, 'BAD_RESPONSE');
  }
  return body;
}
