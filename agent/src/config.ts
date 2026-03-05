import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

export const CONFIG = {
  BACKEND_URL: process.env.BACKEND_URL || 'http://localhost:8080',
  AGENT_SECRET: process.env.AGENT_SECRET,
  HEARTBEAT_INTERVAL: parseInt(process.env.HEARTBEAT_INTERVAL || '5000', 10),
  PORT: '3000',
  DOCKER_SOCKET_PATH: process.env.DOCKER_SOCKET_PATH || '/var/run/docker.sock',
  SABOTEUR_LABELS: ['com.agent.is-saboteur']
};

if (!CONFIG.AGENT_SECRET) {
  console.error('AGENT_SECRET env var is missing - stopping');
  process.exit(1);
}