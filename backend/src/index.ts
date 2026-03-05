import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import prisma from './db';

import internalRouter from './routes/internal';
import frontendRouter from './routes/frontend';

import authenticateAgent from './middleware/authenticateAgent';
import { authenticateUser } from './middleware/authenticateUser';

import cron from 'node-cron';
import checkAgents from './cron/checkAgents';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 8080;

const whitelist = process.env.NODE_ENV === 'production'
  ? [process.env.ALLOWED_ORIGIN]
  : ['localhost', '127.0.0.1'];

app.use(cors({
  origin: (origin, callback) => {
    if(!origin) {
      return callback(null, true);
    }

    try {
      let originURL: URL = new URL(origin);
      if (whitelist.includes(originURL.hostname)) {
        callback(null, true);
      } else {
        callback(null, false);
      }
    } catch (error) {
      callback(null, false);
    }
  },
  credentials: true
}));

// app.use(cors());

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('Hello World');
});

app.get('/health', async (req: Request, res: Response) => {
  try {
    const userCount = await prisma.user.count();
    res.json({
      status: 'OK',
      database: 'Connected',
      users: userCount
    });

  } catch (error) {
    console.error('Database check failed:', error);
    res.status(500).json({ status: 'ERROR', database: 'Disconnected' });
  }
});

app.use("/api/v1/internal/", authenticateAgent, internalRouter);

app.use("/api/v1/frontend/", authenticateUser, frontendRouter);

cron.schedule('*/30 * * * * *', () => {
  checkAgents();
});

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to Database via Prisma');

    app.listen(port, () => {
      console.log(`Server running at port ${port}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();