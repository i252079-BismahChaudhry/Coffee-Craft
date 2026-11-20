// Reads environment values (ADR-002 Amendment 2 and 3). Secrets stay in server/.env, never in code.
import 'dotenv/config';

const config = {
  port: Number(process.env.PORT) || 5000,
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || '',
  databaseName: 'coffeecraft',
};

export default config;
