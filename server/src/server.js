// Starts the backend: connects to MongoDB, then listens on PORT (default 5000).
import app from './app.js';
import config from './config/index.js';
import { connectToDatabase } from './db/connection.js';

async function start() {
  try {
    await connectToDatabase();
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`Coffee Craft server listening on http://localhost:${config.port}`);
  });
}

start();
