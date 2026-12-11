import './config/env.js';
import express from 'express';
import morgan from 'morgan';
import { createServer } from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import taskRoutes from './routes/taskRoutes.js';
import authRouter from './routes/auth.js';
import aiRouter from './routes/aiRoutes.js';
import analyseRouter from './routes/analyse.js';
import workspaceRouter from './routes/workspaceRoutes.js';
import requiredAuth from './middlewares/auth.js';
import aiRateLimiter from './middlewares/rateLimit.js';
import { initSocket } from './socket/sockets.js';
import tasksRouter from './routes/taskRoutes.js';
import requireAuth from './middlewares/auth.js';
import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4']);

const app = express();
const httpServer = createServer(app);

initSocket(httpServer);

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(morgan('dev'));
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'running' }));
app.use('/api/tasks', requiredAuth, taskRoutes);
app.use('/api/auth', authRouter);
app.use('/api/ai', requiredAuth, aiRouter, aiRateLimiter);
app.use('/api/analyse', requiredAuth, analyseRouter);
app.use('/api/workspaces', requiredAuth, workspaceRouter);


app.use((err, req, res, next) => {
  console.error(err.message);
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid task ID' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Something went wrong' });
});

const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected');
    const port = process.env.PORT || 3000;
    httpServer.listen(port, () => console.log(`API running at http://localhost:${port}`));
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    process.exit(1);
  }
};
start();
