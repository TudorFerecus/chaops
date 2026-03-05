import { Agent, AttackJob, Container } from '@prisma/client';
import { AgentResponse, AgentResponseExtended, ExperimentDetails, ExperimentSummary } from '../types/responses';

import { CHECK_INTERVAL_MS } from '../constants/cronConstants';

type AgentWithRelations = Agent & {
  attackJobs: AttackJob[];
  containers: Container[];
};

export const toAgentResponse = (agent: AgentWithRelations): AgentResponse => {
  const isAlive = (new Date().getTime() - new Date(agent.lastHeartbeat).getTime()) < CHECK_INTERVAL_MS;

  let computedStatus: 'ONLINE' | 'OFFLINE' | 'ATTACKING' = 'OFFLINE';

  if (isAlive) {
    const hasActiveJob = agent.attackJobs.some(job => ['PENDING', 'RUNNING'].includes(job.status));
    computedStatus = hasActiveJob ? 'ATTACKING' : 'ONLINE';
  }

  return {
    id: agent.id,
    name: agent.name,
    ipAddress: agent.ipAddress,
    status: computedStatus,
    lastSeenAt: agent.lastHeartbeat.toISOString(),
    organizationId: agent.organizationId,
    containerCount: agent.containers.length || 0,
    activeJobId: agent.attackJobs.find(j => ['PENDING', 'RUNNING'].includes(j.status))?.id || null,
  };
};

export const toAgentResponseExtended = (agent: AgentWithRelations): AgentResponseExtended => {
  return {
    ...toAgentResponse(agent),
    containers: agent.containers,
    attackJobs: agent.attackJobs
  };
}


type JobWithRelations = AttackJob & {
  agent?: { name: string } | null;
};

export const toExperimentSummary = (job: JobWithRelations): ExperimentSummary => {
  return {
    id: job.id,
    type: job.attackType,
    target: job.targetContainerName,
    status: job.status,
    createdAt: job.createdAt.toISOString(),
    agentName: job.agent?.name || 'Unknown Agent'
  };
};

export const toExperimentDetails = (job: any): ExperimentDetails => {
  const summary = toExperimentSummary(job);

  return {
    ...summary,
    logs: job.logs || '',
    configuration: job.configuration,
    createdByEmail: job.user?.email || 'System',
    agentIp: job.agent?.ipAddress || 'Unknown',
    endedAt: null
  };
};