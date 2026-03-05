import { CONFIG } from '../config';
import { CpuConfig, KillConfig, NetworkDelayConfig, NetworkPacketLossConfig } from '../types/attackJob';
import { BaseAttack } from './BaseAttack';
import { KillAttack } from './handlers/KillAttack';
import { CpuStressAttack } from './handlers/CpuStressAttack';
import { HeartbeatResponsePayloadFull } from '../types/heartbeat';
import { NetworkDelayAttack } from './handlers/NetworkDelayAttack';
import { NetworkPacketLossAttack } from './handlers/NetworkPacketLossAttack';

// oop 101, i'm really struggling to maintain clean code
export class AttackFactory {
  static create(request: HeartbeatResponsePayloadFull): BaseAttack<any> {
    const { jobId, type, target, configuration } = request;
    const socket = CONFIG.DOCKER_SOCKET_PATH;

    switch (type) {
      case 'CONTAINER_KILL':
        return new KillAttack(jobId, target, configuration as KillConfig, socket);
      
      case 'CPU_STRESS':
        return new CpuStressAttack(jobId, target, configuration as CpuConfig, socket);
      
      case 'NETWORK_DELAY':
        return new NetworkDelayAttack(jobId, target, configuration as NetworkDelayConfig, socket);
    
      case 'NETWORK_PACKET_LOSS':
        return new NetworkPacketLossAttack(jobId, target, configuration as NetworkPacketLossConfig, socket);

      default:
        throw new Error(`Unknown attack type: ${type}`);
    }
  }
}