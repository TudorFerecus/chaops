import { AttackFactory } from '../attacks/AttackFactory';
import { Logger } from './logger';
import { AttackRegistry } from './AttackRegistry';
import { HeartbeatResponsePayloadFull, HeartbeatResponsePayloadSmall } from '../types/heartbeat';

export const handleAttackCommand = async (payload: HeartbeatResponsePayloadFull) => {
  const jobId = payload.jobId;

  if (AttackRegistry.get(jobId)) {
    await Logger.warn(jobId, `attack is already running locally. Skipping.`);
    return;
  }

  await Logger.info(jobId, `received command: ${payload.type} on ${payload.target}`);

  try {
    const attack = AttackFactory.create(payload);

    AttackRegistry.register(jobId, attack);
  
    await attack.execute();

  } catch (error: any) {
    await Logger.error(payload.jobId, `attack execution failed: ${error.message}`);
  } finally {
    AttackRegistry.remove(jobId);
  }
};

export const handleStopCommand = async (payload: HeartbeatResponsePayloadSmall) => {
  const jobId = payload.jobId;

  if (AttackRegistry.isStopping(jobId)) {
    console.log(`[GUARD] job ${jobId} is already stopping. Ignoring duplicate command.`);
    return; 
  }

  await Logger.info(jobId, `received STOP command.`);

  const attack = AttackRegistry.get(jobId);

  if (attack) {
    AttackRegistry.markStopping(jobId);
    try {
      await attack.stop();
    } catch (err: any) {
      await Logger.error(jobId, `failed to stop attack: ${err.message}`);
    } finally {
      AttackRegistry.remove(jobId);
    }
  } else {
    await Logger.error(jobId, `could not stop attack: job ID not found`);
  }
};