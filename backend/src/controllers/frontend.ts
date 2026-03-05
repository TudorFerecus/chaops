import prisma from '../db';
import { Request, Response } from 'express';

import { toAgentResponse, toAgentResponseExtended, toExperimentDetails, toExperimentSummary } from '../utills/mappers';
import { StartAttackRequest } from '../types/attackJob';
import { DashboardStats } from '../types/dashboard';
import { CreateAgentRequest } from '../types/requests';
import { CreateAgentResponse } from '../types/responses';
import crypto from 'crypto';

async function getAgent(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;
    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        attackJobs: {
          take: 5,
          orderBy: { createdAt: 'desc' },
        },
        containers: true
      }
    });

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    return res.json(toAgentResponseExtended(agent));
}

async function getAgents(req: Request, res: Response) {
    const agents = await prisma.agent.findMany({
      orderBy: { lastHeartbeat: 'desc' },
      include: {
        attackJobs: {
          where: {
            status: {in: ['PENDING', 'RUNNING']}
          },
          take: 1
        },
        containers: true
      }
    })

  const processedAgents = agents.map(agent => toAgentResponse(agent));

  res.json(processedAgents);
}
async function createAgent(req: Request<{}, {}, CreateAgentRequest>, res: Response<CreateAgentResponse | { error: string }>) {
  try {
    const { agentName, agentPort } = req.body;

    if (!agentName || !agentPort) {
      return res.status(400).json({ error: 'Missing required field: agentName or port' });
    }

    const secretKey = crypto.randomBytes(32).toString('hex');

    const newAgent = await prisma.agent.create({
      data: {
        name: agentName,
        ipAddress: '',
        secretKey,
        status: 'OFFLINE',
        organizationId: 'ebdcd50f-f9a9-4ac9-87b9-b01dadefe107'
      }
    });

    const agentWithRelations = {
        ...newAgent,
        attackJobs: [],
        containers: []
    };

    const containerName = agentName.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8080';
    const dockerCommand = `docker run -d -l com.agent.is-saboteur=true -e BACKEND_URL="${backendUrl}" -e AGENT_SECRET=${secretKey} -v /var/run/docker.sock:/var/run/docker.sock -p ${agentPort}:3000 --name ${containerName} tudorferecus/chaos-agent:latest`;

    const response: CreateAgentResponse = {
        agent: toAgentResponse(agentWithRelations),
        secretKey,
        dockerCommand
    };

    return res.status(201).json(response);
  } catch (error) {
    console.error('Create Agent Error:', error);
    return res.status(500).json({ error: 'Failed to create agent: ' + error });
  }
}

async function deleteAgent(req: Request<{ id: string }>, res: Response) {
    const { id } = req.params;

    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        attackJobs: {
          where: {
            status: { in: ['RUNNING', 'PENDING'] }
          }
        }
      }
    });

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    if (agent.attackJobs.length > 0) {
      return res.status(409).json({
        error: 'Cannot delete agent while attacks are running. Stop the attacks first.',
        activeJobs: agent.attackJobs.map(j => j.id)
      });
    }

    await prisma.agent.delete({
      where: { id }
    });

    return res.json({ message: 'Agent deleted successfully' });
  }

type GetExperimentsQuery = {
  limit?: string;
  page?: string;
  search?: string;
  status?: string;
  sort?: string;
  order?: string;
};

async function getExperiments(req: Request<{}, {}, {}, GetExperimentsQuery>, res: Response) {
  try {
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '10');

    const search = req.query.search || '';
    const status = req.query.status || 'ALL';
    
    const sortField = req.query.sort || 'createdAt';
    const sortOrder = req.query.order === 'asc' ? 'asc' : 'desc';

    const where: any = {};
    
    if (search) {
      where.targetContainerName = {
        contains: search,
        mode: 'insensitive'
      };
    }
    
    if (status && status !== 'ALL') {
      where.status = status;
    }

    const allowedSortFields = ['createdAt', 'status', 'attackType', 'targetContainerName'];
    const orderBy: any = allowedSortFields.includes(sortField) 
      ? { [sortField]: sortOrder } 
      : { createdAt: 'desc' };

    const [jobs, totalItems] = await Promise.all([
      prisma.attackJob.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          agent: { select: { name: true } }
        }
      }),
      prisma.attackJob.count({ where })
    ]);

    const data = jobs.map(job => toExperimentSummary(job));
    const totalPages = Math.ceil(totalItems / limit);

    res.json({
      data,
      meta: {
        page,
        limit,
        totalItems,
        totalPages
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Error fetching experiments ' + error });
  }
}

async function getExperiment(req: Request<{ id: string }>, res: Response) {
  const { id } = req.params;
  
  const job = await prisma.attackJob.findUnique({
    where: { id },
    include: {
      agent: true, 
      user: true
    }
  });

  if (!job) return res.status(404).json({ error: 'Not found' });

  res.json(toExperimentDetails(job));
};

async function startAttack(req: Request<{}, {}, StartAttackRequest>, res: Response) {
  try {
    const { agentId, targetContainerName, attackType, configuration } = req.body;
    
    if (!agentId || !targetContainerName || !attackType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const agent = await prisma.agent.findUnique({
      where: { id: agentId }
    });

    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    if (agent.status !== 'ONLINE')
      return res.status(400).json({ error: 'Agent is OFFLINE. Cannot start attack.' });

    const activeJob = await prisma.attackJob.findFirst({
      where: {
        agentId: agentId,
        status: { in: ['PENDING', 'RUNNING'] }
      }
    });

    if (activeJob) {
      return res.status(409).json({ 
        error: 'Agent is already busy with another attack',
        activeJobId: activeJob.id
      });
    }

    const newJob = await prisma.attackJob.create({
      data: {
        agentId,
        targetContainerName,
        attackType,
        status: 'PENDING',
        configuration: configuration as any,
        createdBy: req.user.id
      }
    });

    res.status(201).json({
      message: 'Attack scheduled successfully',
      jobId: newJob.id,
      status: 'PENDING'
    });

  } catch (error) {
    console.error('Start Attack Error:', error);
    res.status(500).json({ error: 'Failed to start attack' + error });
  }
};

async function stopAttack(req: Request<{ id: string}>, res: Response) {
  const { id } = req.params;

  const job = await prisma.attackJob.findUnique({
    where: { id }
  });

  if (!job) {
    return res.status(404).json({ error: 'Attack job not found' });
  }

  if (job.status === 'PENDING') {
    await prisma.attackJob.update({
      where: { id },
      data: { 
        status: 'CANCELLED',
        logs: (job.logs || '') + `[${new Date().toISOString()}] [INFO] Attack cancelled by user before start.\n`
      }
    });
    return res.json({ message: 'Attack cancelled immediately.' });
  }

  if (job.status === 'RUNNING') {
      await prisma.attackJob.update({
        where: { id },
        data: { 
          // not stopping directly, wait for agent confirmation
          status: 'STOP_REQUESTED'
        }
      });
      return res.json({ message: 'Stop signal sent to agent. Waiting for confirmation...' });
    }

    return res.status(400).json({ error: 'Attack is already finished or stopped.' });
}

async function getDashboardStats(req: Request, res: Response) {
  try {
    const [
      totalAgents,
      onlineAgents,
      totalJobs,
      runningJobs,
      failedJobs,
      recentActivity
    ] = await Promise.all([
      prisma.agent.count(),
      prisma.agent.count({ where: { status: 'ONLINE' } }),

      prisma.attackJob.count(),
      prisma.attackJob.count({ where: { status: { in: ['RUNNING', 'PENDING'] } } }),
      prisma.attackJob.count({ where: { status: 'FAILED' } }),

      prisma.attackJob.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          agent: { select: { name: true } }
        }
      })
    ]);

    const response: DashboardStats = {
      agents: {
        total: totalAgents,
        online: onlineAgents,
        offline: totalAgents - onlineAgents
      },
      experiments: {
        total: totalJobs,
        running: runningJobs,
        failed: failedJobs,
        completed: totalJobs - runningJobs - failedJobs
      },
      recentActivity: recentActivity.map(job => ({
        id: job.id,
        type: job.attackType,
        target: job.targetContainerName,
        agentName: job.agent?.name || 'Unknown',
        status: job.status,
        timestamp: job.createdAt.toISOString()
      }))
    };

    res.json(response);

  } catch (error) {
    console.error('Dashboard Stats Error:', error);
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
};

export {
  getAgent,
  getAgents,
  createAgent,
  deleteAgent,
  getExperiments,
  getExperiment,
  startAttack,
  stopAttack,
  getDashboardStats
}