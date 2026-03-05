import request from 'supertest';
import express from 'express';
import prisma from '../db';
import internalRouter from '../routes/internal';
import authenticateAgent from '../middleware/authenticateAgent';

jest.mock('../db', () => ({
  __esModule: true,
  default: {
    agent: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    attackJob: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

const prismaMock = prisma as any;

const app = express();
app.use(express.json());

app.use(authenticateAgent); 
app.use(internalRouter);

describe('Internal Agent API Tests', () => {

  const MOCK_AGENT = { id: 'agent-123', secretKey: 'secret-key-007', status: 'ONLINE' };
  const API_HEADER = 'x-agent-secret';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Authentication Middleware', () => {
    
    it('should return 400 if X-Agent-Key header is missing', async () => {
      const res = await request(app).post('/heartbeat/');
      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Missing X-Agent-Key/);
    });

    it('should return 403 if Agent Key is invalid', async () => {
      prismaMock.agent.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post('/heartbeat/')
        .set(API_HEADER, 'invalid-key');

      expect(res.status).toBe(403);
      expect(res.body.error).toBe('Invalid agent key');
    });

    it('should allow request if Agent Key is valid', async () => {
      prismaMock.agent.findUnique.mockResolvedValue(MOCK_AGENT);
      prismaMock.agent.update.mockResolvedValue(MOCK_AGENT);
      prismaMock.attackJob.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post('/heartbeat/')
        .set(API_HEADER, 'secret-key-007');

      expect(res.status).toBe(200);
    });
  });

  describe('POST /heartbeat/', () => {
    
    beforeEach(() => {
        prismaMock.agent.findUnique.mockResolvedValue(MOCK_AGENT);
        prismaMock.agent.update.mockResolvedValue(MOCK_AGENT);
    });

    it('should update heartbeat and return NOTHING_TO_DO if no jobs', async () => {
      prismaMock.attackJob.findFirst.mockResolvedValue(null);

      const res = await request(app)
        .post('/heartbeat/')
        .set(API_HEADER, 'secret-key-007');

      expect(res.status).toBe(200);
      expect(res.body.command).toBe('NOTHING_TO_DO');
      
      expect(prismaMock.agent.update).toHaveBeenCalledWith(expect.objectContaining({
          where: { id: MOCK_AGENT.id },
          data: expect.objectContaining({ status: 'ONLINE' })
      }));
    });

    it('should return STOP_ATTACK if a job is marked STOP_REQUESTED', async () => {
      prismaMock.attackJob.findFirst.mockResolvedValueOnce({ id: 'job-stop-1' }); 

      const res = await request(app)
        .post('/heartbeat/')
        .set(API_HEADER, 'secret-key-007');

      expect(res.body.command).toBe('STOP_ATTACK');
      expect(res.body.payload.jobId).toBe('job-stop-1');
    });

    it('should return START_ATTACK and update status to RUNNING if pending job exists', async () => {
      prismaMock.attackJob.findFirst.mockResolvedValueOnce(null);
      
      const pendingJob = {
          id: 'job-start-1',
          targetContainerName: 'nginx',
          attackType: 'cpu',
          configuration: { load: 100 }
      };
      prismaMock.attackJob.findFirst.mockResolvedValueOnce(pendingJob);

      const res = await request(app)
        .post('/heartbeat/')
        .set(API_HEADER, 'secret-key-007');

      expect(res.body.command).toBe('START_ATTACK');
      expect(res.body.payload).toEqual({
          jobId: 'job-start-1',
          target: 'nginx',
          type: 'cpu',
          config: { load: 100 }
      });

      expect(prismaMock.attackJob.update).toHaveBeenCalledWith({
          where: { id: 'job-start-1' },
          data: { status: 'RUNNING' }
      });
    });
  });

  describe('POST /log-update/', () => {
    
    beforeEach(() => {
        prismaMock.agent.findUnique.mockResolvedValue(MOCK_AGENT);
    });

    const validLogBody = {
        jobId: 'job-1',
        level: 'INFO',
        message: 'Attack started',
        timestamp: new Date().toISOString()
    };

    it('should return 400 for invalid log format', async () => {
        const res = await request(app)
            .post('/log-update/')
            .set(API_HEADER, 'secret-key-007')
            .send({ jobId: 'only-job-id' });

        expect(res.status).toBe(400);
    });

    it('should return 404 if Job not found', async () => {
        prismaMock.attackJob.findUnique.mockResolvedValue(null);

        const res = await request(app)
            .post('/log-update/')
            .set(API_HEADER, 'secret-key-007')
            .send(validLogBody);

        expect(res.status).toBe(404);
    });

    it('should append logs successfully', async () => {
        const existingJob = { id: 'job-1', logs: 'Old Log\n', status: 'RUNNING' };
        prismaMock.attackJob.findUnique.mockResolvedValue(existingJob);

        const res = await request(app)
            .post('/log-update/')
            .set(API_HEADER, 'secret-key-007')
            .send(validLogBody);

        expect(res.status).toBe(200);

        expect(prismaMock.attackJob.update).toHaveBeenCalledWith(expect.objectContaining({
            where: { id: 'job-1' },
            data: expect.objectContaining({
                logs: expect.stringContaining('Attack started') 
            })
        }));
    });

    it('should change status to FAILED if log level is ERROR', async () => {
        const existingJob = { id: 'job-1', logs: '', status: 'RUNNING' };
        prismaMock.attackJob.findUnique.mockResolvedValue(existingJob);

        const errorLog = { ...validLogBody, level: 'ERROR' };

        await request(app)
            .post('/log-update/')
            .set(API_HEADER, 'secret-key-007')
            .send(errorLog);

        expect(prismaMock.attackJob.update).toHaveBeenCalledWith(expect.objectContaining({
            data: expect.objectContaining({
                status: 'FAILED'
            })
        }));
    });
  });

});