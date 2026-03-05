import express from 'express';
import { Express } from 'express';
import { CONFIG } from './config';
import { sendHeartbeat } from './services/api';
import { handleAttackCommand, handleStopCommand } from './services/attackExecutor';
import { HeartbeatResponse, HeartbeatResponsePayloadFull } from './types/heartbeat';

const app: Express = express();

const startHeartbeatLoop = async () => {
  const response = await sendHeartbeat() as HeartbeatResponse;

  if (!response) {
    console.error('\n\n[HEARTBEAT_LOOP] failed to get heartbeat response, retrying');
  }

  else if (response.command === 'START_ATTACK') {
    console.log('\n\n[HEARTBEAT_LOOP] attack signal received!');
    handleAttackCommand(response.payload as HeartbeatResponsePayloadFull);
  }

  else if (response.command === 'STOP_ATTACK') {
    console.log('\n\n[HEARTBEAT_LOOP] stop signal received');
    handleStopCommand(response.payload)
  }


  setTimeout(startHeartbeatLoop, CONFIG.HEARTBEAT_INTERVAL);
};

app.use(express.json());
startHeartbeatLoop();

app.listen(CONFIG.PORT, () => {
  console.log(`[agent]: Agent is running at port ${CONFIG.PORT}`);
});