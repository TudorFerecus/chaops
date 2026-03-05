export interface LogEntry {
  jobId: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS' | 'START';
  message: string;
  timestamp: string;
}