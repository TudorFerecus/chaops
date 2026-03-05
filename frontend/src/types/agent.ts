export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  state: string;
  dockerId: string;
}

export interface Agent {
  id: string;
  name: string;
  status: 'ONLINE' | 'OFFLINE';
  ip: string;
  containers?: ContainerInfo[];
}

export interface AgentResponse {
  id: string;
  name: string;
  ipAddress: string;
  status: string;
  lastSeenAt: string;
  organizationId: string;
  containerCount: number;
  activeJobId: string | null;
}

export interface CreateAgentResponse {
  agent: AgentResponse;
  secretKey: string;
  dockerCommand: string;
}

export interface CreateAgentRequest {
  agentName: string;
  agentPort: number;
}
