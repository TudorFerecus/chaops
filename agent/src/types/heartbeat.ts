import { AttackConfiguration, AttackType } from './attackJob';
import { ContainerInfo } from './ContainerInfo';

export interface HeartbeatRequest {
  timestamp: string;
  status: 'ONLINE' | 'OFFLINE';
  containers: ContainerInfo[];
}

export interface HeartbeatResponsePayloadSmall {
    jobId: string;
}

export interface HeartbeatResponsePayloadFull extends HeartbeatResponsePayloadSmall {
    target: string;
    type: AttackType;
    configuration: AttackConfiguration;
}

export type HeartbeatResponsePayload = HeartbeatResponsePayloadSmall | HeartbeatResponsePayloadFull;

export interface NothingToDoResponse {
  status: 'OK';
  command: 'NOTHING_TO_DO';
}

export interface StopAttackResponse {
  status: 'OK';
  command: 'STOP_ATTACK';
  payload: HeartbeatResponsePayload;
}

export interface StartAttackResponse {
  status: 'OK';
  command: 'START_ATTACK';
  payload: HeartbeatResponsePayloadFull;
}

export type HeartbeatResponse = 
  | NothingToDoResponse 
  | StopAttackResponse 
  | StartAttackResponse;