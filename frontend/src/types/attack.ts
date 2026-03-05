export type AttackType =
  | 'CPU_STRESS'
  | 'MEMORY_STRESS'
  | 'CONTAINER_KILL'
  | 'NETWORK_DELAY'
  | 'NETWORK_PACKET_LOSS';

export interface StartAttackRequest {
  agentId: string;
  targetContainerName: string;
  attackType: AttackType;
  configuration: AttackConfiguration;
}

export type AttackConfiguration =
  | CpuConfig
  | MemoryConfig
  | NetworkDelayConfig
  | NetworkPacketLossConfig
  | KillConfig;

export interface BaseAttackConfig {
  duration?: number; // sec
}

export interface CpuConfig extends BaseAttackConfig {
  load: number;
  workers?: number;
}

export interface MemoryConfig extends BaseAttackConfig {
  amount: string;
}

export interface AttackStep {
  id: string;
  attackJobId: string;
  stepOrder: number;
  logAction: string;
  timestamp: string;
}

export interface AttackDetail {
  id: string;
  type: string;
  target: string;
  status: string;
  createdAt: string;
  agentName: string;
  logs: string;
  configuration: AttackConfiguration;
  createdByEmail: string;
  agentIp: string;
  endedAt: string | null;
}

export interface NetworkDelayConfig extends BaseAttackConfig {
  delay?: number;
  jitter?: number;
  interface?: string;
}

export interface NetworkPacketLossConfig extends BaseAttackConfig {
  lossPercentage?: number;
  interface?: string;
}

export interface KillConfig {
  signal: 'SIGKILL' | 'SIGTERM';
}

export interface ExperimentSummary {
  id: string;
  type: string;
  target: string;
  status: string;
  createdAt: string;
  agentName: string;
  createdByEmail: string;
  endedAt: string | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
