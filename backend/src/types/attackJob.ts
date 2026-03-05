export type AttackType = 'CPU_STRESS' | 'MEMORY_STRESS' | 'CONTAINER_KILL' | 'NETWORK_DELAY' | 'NETWORK_PACKET_LOSS';

export interface StartAttackRequest {
  agentId: string;
  targetContainerName: string;
  attackType: AttackType;
  configuration: AttackConfiguration;
}

// polymorphism because we have diffrent configurations for each attack type unfortunately
export type AttackConfiguration = 
  | CpuConfig 
  | MemoryConfig 
  | NetworkDelayConfig 
  | NetworkPacketLossConfig 
  | KillConfig;

interface BaseAttackConfig {
  duration?: number; // seconds
}

export interface CpuConfig extends BaseAttackConfig {
  load: number;
  workers?: number;
}

export interface MemoryConfig extends BaseAttackConfig {
  amount: string;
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
