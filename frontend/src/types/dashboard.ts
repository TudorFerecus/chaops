export interface DashboardStats {
  agents: {
    total: number;
    online: number;
    offline: number;
  };
  experiments: {
    total: number;
    completed: number;
    failed: number;
    running: number;
  };
  recentActivity: Array<{
    id: string;
    type: string;
    target: string;
    agentName: string;
    status: string;
    timestamp: string;
  }>;
}
