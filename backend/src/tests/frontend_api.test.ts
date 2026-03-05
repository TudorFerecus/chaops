import request from 'supertest';
import express from 'express';
import frontendRouter from '../routes/frontend';
import prisma from '../db';

jest.mock('../db', () => ({
  __esModule: true,
  default: {
    agent: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    attackJob: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  },
}));

const prismaMock = prisma as any;

jest.mock('../middleware/authenticateUser', () => ({
  canView: (req: any, res: any, next: any) => {
    res.locals.user = { id: 'admin-uuid', role: ['ADMIN'] }; 
    req.user = { id: 'admin-uuid', role: ['ADMIN'] };
    next();
  },
  canEdit: (req: any, res: any, next: any) => {
    res.locals.user = { id: 'admin-uuid', role: ['ADMIN'] };
    req.user = { id: 'admin-uuid', role: ['ADMIN'] };
    next();
  },
}));

const app = express();
app.use(express.json());
app.use(frontendRouter);

describe('Frontend API Integration Tests', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /agents/', () => {
    it('should return list of agents', async () => {
      const mockAgents = [
        { 
          id: 'agent-1', 
          name: '007', 
          status: 'ONLINE', 
          lastHeartbeat: new Date(),
          _count: { containers: 2 },
          attackJobs: []
        }
      ];
      prismaMock.agent.findMany.mockResolvedValue(mockAgents);

      const res = await request(app).get('/agents/');

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('007');
      expect(prismaMock.agent.findMany).toHaveBeenCalledTimes(1);
    });
  });

  describe('POST /experiments/ (Start Attack)', () => {
    
    it('should return 400 if required fields are missing', async () => {
      const res = await request(app)
        .post('/experiments/')
        .send({ agentId: 'some-id' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Missing required fields/);
    });

    it('should return 404 if agent does not exist', async () => {
      prismaMock.agent.findUnique.mockResolvedValue(null);

      const res = await request(app)
        .post('/experiments/')
        .send({ agentId: 'fake-id', targetContainerName: 'api', attackType: 'cpu' });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Agent not found');
    });

    it('should return 400 if agent is OFFLINE', async () => {
      prismaMock.agent.findUnique.mockResolvedValue({ id: '1', status: 'OFFLINE' });

      const res = await request(app)
        .post('/experiments/')
        .send({ agentId: '1', targetContainerName: 'api', attackType: 'cpu' });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/Agent is OFFLINE/);
    });

    it('should return 409 if agent is already busy', async () => {
      prismaMock.agent.findUnique.mockResolvedValue({ id: '1', status: 'ONLINE' });
      prismaMock.attackJob.findFirst.mockResolvedValue({ id: 'job-running-123' });

      const res = await request(app)
        .post('/experiments/')
        .send({ agentId: '1', targetContainerName: 'api', attackType: 'cpu' });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/Agent is already busy/);
    });

    it('should create attack job successfully (Happy Path)', async () => {
      prismaMock.agent.findUnique.mockResolvedValue({ id: '1', status: 'ONLINE' });
      prismaMock.attackJob.findFirst.mockResolvedValue(null);
      prismaMock.attackJob.create.mockResolvedValue({ 
        id: 'new-job-id', 
        status: 'PENDING' 
      });

      const res = await request(app)
        .post('/experiments/')
        .send({ 
          agentId: '1', 
          targetContainerName: 'api', 
          attackType: 'cpu',
          configuration: { duration: 60 }
        });

      expect(res.status).toBe(201);
      expect(res.body.jobId).toBe('new-job-id');
      
      expect(prismaMock.attackJob.create).toHaveBeenCalledWith(expect.objectContaining({
        data: expect.objectContaining({
          agentId: '1',
          createdBy: 'admin-uuid'
        })
      }));
    });
  });

  describe('GET /dashboard/stats', () => {
    it('should aggregate stats correctly', async () => {
      prismaMock.agent.count
        .mockResolvedValueOnce(10)
        .mockResolvedValueOnce(8);
      
      prismaMock.attackJob.count
        .mockResolvedValueOnce(100)
        .mockResolvedValueOnce(5)
        .mockResolvedValueOnce(2);

      prismaMock.attackJob.findMany.mockResolvedValue([]);

      const res = await request(app).get('/dashboard/stats');

      expect(res.status).toBe(200);
      expect(res.body.agents.total).toBe(10);
      expect(res.body.agents.offline).toBe(2);
      expect(res.body.experiments.completed).toBe(93);
    });
  });
});

describe('GET /agents/:id', () => {
    it('should return agent details if found', async () => {
      const mockAgent = {
        id: 'agent-1',
        name: '007',
        status: 'ONLINE',
        lastHeartbeat: new Date(),
        _count: { containers: 5 },
        attackJobs: []
      };
      prismaMock.agent.findUnique.mockResolvedValue(mockAgent);

      const res = await request(app).get('/agents/agent-1');

      expect(res.status).toBe(200);
      expect(res.body.id).toBe('agent-1');
    });

    it('should return 404 if agent not found', async () => {
      prismaMock.agent.findUnique.mockResolvedValue(null);
      const res = await request(app).get('/agents/fake-id');
      expect(res.status).toBe(404);
    });
  });

describe('DELETE /agents/:id', () => {
  it('should delete agent if no active attacks', async () => {
    prismaMock.agent.findUnique.mockResolvedValue({
      id: 'agent-1',
      attackJobs: [] 
    });
    prismaMock.agent.delete.mockResolvedValue({});

    const res = await request(app).delete('/agents/agent-1');

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted successfully/);
  });

  it('should return 409 if agent has active attacks', async () => {
    prismaMock.agent.findUnique.mockResolvedValue({
      id: 'agent-1',
      attackJobs: [{ id: 'job-1', status: 'RUNNING' }]
    });

    const res = await request(app).delete('/agents/agent-1');

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/Cannot delete agent/);
  });

  it('should return 404 if agent does not exist', async () => {
    prismaMock.agent.findUnique.mockResolvedValue(null);
    const res = await request(app).delete('/agents/fake-id');
    expect(res.status).toBe(404);
  });
});

describe('POST /experiments/:id/stop', () => {
  it('should cancel immediately if status is PENDING', async () => {
    prismaMock.attackJob.findUnique.mockResolvedValue({
      id: 'job-1',
      status: 'PENDING',
      logs: ''
    });

    const res = await request(app).post('/experiments/job-1/stop');

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/cancelled immediately/);
    expect(prismaMock.attackJob.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'CANCELLED' }) })
    );
  });

  it('should request stop if status is RUNNING', async () => {
    prismaMock.attackJob.findUnique.mockResolvedValue({
      id: 'job-1',
      status: 'RUNNING'
    });

    const res = await request(app).post('/experiments/job-1/stop');

    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/Stop signal sent/);
    expect(prismaMock.attackJob.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: 'STOP_REQUESTED' }) })
    );
  });

  it('should return 400 if job is already finished/failed', async () => {
    prismaMock.attackJob.findUnique.mockResolvedValue({
      id: 'job-1',
      status: 'COMPLETED'
    });

    const res = await request(app).post('/experiments/job-1/stop');

    expect(res.status).toBe(400);
  });

  it('should return 404 if job not found', async () => {
    prismaMock.attackJob.findUnique.mockResolvedValue(null);
    const res = await request(app).post('/experiments/fake-job/stop');
    expect(res.status).toBe(404);
  });
});

describe('GET /experiments/', () => {
  it('should return list of experiments with pagination', async () => {
    prismaMock.attackJob.findMany.mockResolvedValue([
      { id: 'job-1', status: 'COMPLETED', createdAt: new Date(), agent: { name: '007' } }
    ]);

    const res = await request(app).get('/experiments/?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should handle database errors (500)', async () => {
    prismaMock.attackJob.findMany.mockRejectedValue(new Error('DB Error'));
    const res = await request(app).get('/experiments/');
    expect(res.status).toBe(500);
  });
});

describe('GET /experiments/:id', () => {
  it('should return experiment details', async () => {
    prismaMock.attackJob.findUnique.mockResolvedValue({
        id: 'job-1',
        status: 'COMPLETED',
        attackType: 'cpu',
        targetContainerName: 'api-1',
        createdAt: new Date(),
        agent: { name: '007' },
        user: { email: 'admin@test.com' },
        configuration: {},
        logs: 'some logs'
      });

    const res = await request(app).get('/experiments/job-1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe('job-1');
  });
});