import axios from "axios";
import { getRunningContainers } from "./docker";
import { CONFIG } from "../config";

export interface LogPayload {
  jobId: string;
  level: string;
  message: string;
  timestamp: string;
}

const apiClient = axios.create({
  baseURL: CONFIG.BACKEND_URL,
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
    'x-agent-secret': CONFIG.AGENT_SECRET 
  }
});

export const sendHeartbeat = async () => {
    try {

        const containers = await getRunningContainers();

        const payload = {
            timestamp: new Date().toISOString(),
            status: 'ONLINE',
            containers: containers
        };
        const response = await apiClient.post('/api/v1/internal/heartbeat', payload);
        return response.data;
    }
    catch (error: any) {
        handleApiError(error, 'Heartbeat');
        return null;
    }
}

export const sendLogToBackend = async (payload: LogPayload): Promise<void> => {
  await apiClient.post('/api/v1/internal/log-update', payload);
};

function handleApiError(error: any, context: string) {
  if (error.response) {
    if (error.response.status === 401) {
      console.error(`[${context}] unauthorized - check AGENT_SECRET!`);
    } else {
      console.error(`[${context}] server error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
    }
  } else if (error.request) {
    console.error(`[${context}] backend unreachable at ${CONFIG.BACKEND_URL}`);
  } else {
    console.error(`[${context}] internal error: ${error.message}`);
  }
}