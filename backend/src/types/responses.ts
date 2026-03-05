import { AttackJob, Container } from "@prisma/client";

export interface AgentResponse {
  id: string;
  name: string;
  ipAddress: string;
  status: 'ONLINE' | 'OFFLINE' | 'ATTACKING';
  lastSeenAt: string;
  containerCount: number;
  activeJobId: string | null;
  organizationId: string;
}

export interface AgentResponseExtended extends AgentResponse {
  containers: Container[];
  attackJobs: AttackJob[];
}

export interface CreateAgentResponse {
  agent: AgentResponse;
  secretKey: string;
  dockerCommand: string;
}
export interface ExperimentSummary {
  id: string;
  type: string;
  target: string;
  status: string;
  createdAt: string;
  agentName: string;
}

export interface ExperimentDetails extends ExperimentSummary {
  endedAt?: string | null;
  logs: string;
  configuration: any;
  createdByEmail?: string;
  agentIp: string;
}