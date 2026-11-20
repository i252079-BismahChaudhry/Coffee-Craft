// Builds the Express application. Kept separate from server.js so tests can use it with Supertest.
import express from 'express';
import cors from 'cors';
import config from './config/index.js';
import routes from './api/routes.js';

const app = express();

app.use(cors({ origin: config.clientOrigin }));
app.use(express.json());
app.use('/api', routes);

export default app;
