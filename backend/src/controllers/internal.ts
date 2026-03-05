import prisma from '../db';
import { Request, Response } from 'express';
import { LogEntry } from '../types/logs';
import { HeartbeatRequest, HeartbeatResponse } from '../types/heartbeat';
import { AttackConfiguration, AttackType } from '../types/attackJob';


async function postHeartbeat(
  req: Request<{}, {}, HeartbeatRequest>, 
  res: Response<HeartbeatResponse>
) {
    const agent = res.locals.agent;
    const { timestamp, status, containers } = req.body;

    await prisma.$transaction(async (tx) => {
        await tx.agent.update({
            where: { id: agent.id },
            data: { 
                lastHeartbeat: new Date(timestamp),
                status: status
            }
        });

        if (containers && Array.isArray(containers)) {
            for (const c of containers) {
                await tx.container.upsert({
                    where: { id: c.id },
                    update: {
                        name: c.name,
                        image: c.image,
                        state: c.state,
                    },
                    create: {
                        id: c.id,
                        name: c.name,
                        image: c.image || 'unknown',
                        state: c.state || 'unknown',
                        dockerId: c.dockerId || 'unknown', 
                        agent: { connect: { id: agent.id } }
                    }
                });
            }

            const activeIds = containers.map(c => c.id);
            await tx.container.updateMany({
                where: {
                    agentId: agent.id,
                    id: { notIn: activeIds }
                },
                data: { state: 'STOPPED' }
            });
        }
    });

    const stopJob = await prisma.attackJob.findFirst({
      where: {
        agentId: agent.id,
        status: 'STOP_REQUESTED'
      }
    });

    if (stopJob) {
      return res.json({
        status: 'OK',
        command: 'STOP_ATTACK',
        payload: { 
          jobId: stopJob.id
        }
      });
    }
    
    const startJob = await prisma.attackJob.findFirst({
      where: {
        agentId: agent.id,
        status: 'PENDING'
      },
      orderBy: { createdAt: 'asc' }
    });

    if (startJob) {
      await prisma.attackJob.update({
        where: { id: startJob.id },
        data: { status: 'RUNNING' }
      });

      const config = startJob.configuration as AttackConfiguration;
      const attackType = startJob.attackType as AttackType;

      return res.json({
        status: 'OK',
        command: 'START_ATTACK',
        payload: {
          jobId: startJob.id,
          target: startJob.targetContainerName,
          type: attackType,
          configuration: config
        }
      });
    }

    return res.json({ 
        status: 'OK', 
        command: 'NOTHING_TO_DO' 
    });
}

async function postLogs(req: Request<{}, {}, LogEntry>, res: Response) {
    try {
        const logEntry = req.body;

        if(!logEntry || !logEntry.jobId || !logEntry.level || !logEntry.message || !logEntry.timestamp) {
            return res.status(400).json({ error: 'Invalid log entry format' });
        }

        const job = await prisma.attackJob.findUnique({
            where: { id: logEntry.jobId }
        });

        if(!job) {
            return res.status(404).json({ error: 'Job not found' });
        }

        const formattedLog = `[${logEntry.timestamp || new Date().toISOString()}] [${logEntry.level || 'INFO'}] ${logEntry.message}\n`;
        await prisma.attackJob.update({
        where: { id: logEntry.jobId },
        data: {
            logs: (job.logs || '') + formattedLog,
            status: logEntry.level === 'ERROR' ? 'FAILED' : job.status
        }
        });

        if(logEntry.level === 'START')
            await prisma.attackJob.update({
                where: { id: logEntry.jobId },
                data: { status: 'RUNNING' }
             });

        if(logEntry.level === 'SUCCESS')
            await prisma.attackJob.update({
                where: { id: logEntry.jobId },
                data: { status: 'COMPLETED' }
             });

        return res.json({ status: 'OK', message: 'Log entry recorded' });

    } catch (error) {
        return res.status(500).json({ error: 'Internal server error' });
    }
}

export default {
    postHeartbeat,
    postLogs
};
