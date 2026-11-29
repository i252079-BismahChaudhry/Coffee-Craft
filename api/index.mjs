// Vercel entry point (ADR-002 Amendment 10). It runs the same Express app as server/src/server.js,
// as one serverless function for every /api/... request. No business logic here.
import app from '../server/src/app.js';
import { connectToDatabase } from '../server/src/db/connection.js';
import { sendError } from '../server/src/api/errorHandler.js';

// One MongoDB connection per function instance, reused between requests.
let connecting = null;

export default async function handler(req, res) {
  try {
    connecting ??= connectToDatabase();
    await connecting;
  } catch (error) {
    connecting = null; // try again on the next request
    console.error('Could not connect to MongoDB:', error.message);
    sendError(res, 500, 'SERVER_ERROR', 'Something went wrong on the server.');
    return;
  }
  return app(req, res);
}
