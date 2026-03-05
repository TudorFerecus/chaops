import React from 'react';
import {
  Users,
  FlaskConical,
  BarChart3,
  Play,
  StopCircle,
  Trash2,
} from 'lucide-react';
import { Tab, Ep, Method } from './types';
import { StartAttackRequest } from '../../types/attack';

export const METHOD_CLS: Record<Method, string> = {
  GET: 'bg-sky-500/10 text-sky-300 border border-sky-500/30',
  POST: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30',
  DELETE: 'bg-rose-500/10 text-rose-300 border border-rose-500/30',
};

export const TAB_ACTIVE: Record<Tab, string> = {
  agents:
    'bg-blue-600/20 border-blue-500/40 text-blue-300 shadow-[0_8px_32px_rgba(59,130,246,0.2)]',
  experiments:
    'bg-violet-600/20 border-violet-500/40 text-violet-300 shadow-[0_8px_32px_rgba(139,92,246,0.2)]',
  dashboard:
    'bg-teal-600/20 border-teal-500/40 text-teal-300 shadow-[0_8px_32px_rgba(20,184,166,0.2)]',
};

export const DEFAULT_ATTACK: StartAttackRequest = {
  agentId: '123',
  targetContainerName: 'nginx-victim',
  attackType: 'CPU_STRESS',
  configuration: {
    duration: 60,
    load: 100,
  },
};

export const TabIcons: Record<
  Tab,
  React.FC<import('lucide-react').LucideProps>
> = {
  agents: Users,
  experiments: FlaskConical,
  dashboard: BarChart3,
};

export const TabLabels: Record<Tab, string> = {
  agents: 'Agents',
  experiments: 'Experiments',
  dashboard: 'Dashboard',
};

export const getGroups = (): Record<Tab, Ep[]> => ({
  agents: [
    {
      id: 'get-agents',
      method: 'GET',
      path: () => '/agents',
      displayPath: '/agents',
      label: 'List all agents',
      Icon: Users,
      requiredRoles: ['viewer', 'attacker', 'admin'],
    },
    {
      id: 'get-agent',
      method: 'GET',
      path: (id) => `/agents/${id}`,
      displayPath: `/agents/:id`,
      label: 'Get agent by ID',
      Icon: Play,
      requiredRoles: ['viewer', 'attacker', 'admin'],
    },
    {
      id: 'del-agent',
      method: 'DELETE',
      path: (id) => `/agents/${id}`,
      displayPath: `/agents/:id`,
      label: 'Delete agent',
      Icon: Trash2,
      requiredRoles: ['attacker', 'admin'],
    },
  ],
  experiments: [
    {
      id: 'get-exps',
      method: 'GET',
      path: () => '/experiments',
      displayPath: '/experiments',
      label: 'List experiments',
      Icon: FlaskConical,
      requiredRoles: ['viewer', 'attacker', 'admin'],
    },
    {
      id: 'get-exp',
      method: 'GET',
      path: (id) => `/experiments/${id}`,
      displayPath: `/experiments/:id`,
      label: 'Get experiment',
      Icon: Play,
      requiredRoles: ['viewer', 'attacker', 'admin'],
    },
    {
      id: 'start-exp',
      method: 'POST',
      path: () => '/experiments',
      displayPath: '/experiments',
      label: 'Start attack',
      Icon: Play,
      requiresBody: true,
      defaultBody: DEFAULT_ATTACK,
      requiredRoles: ['attacker', 'admin'],
    },
    {
      id: 'stop-exp',
      method: 'POST',
      path: (id) => `/experiments/${id}/stop`,
      displayPath: `/experiments/:id/stop`,
      label: 'Stop attack',
      Icon: StopCircle,
      requiredRoles: ['attacker', 'admin'],
    },
  ],
  dashboard: [
    {
      id: 'get-stats',
      method: 'GET',
      path: () => '/dashboard/stats',
      displayPath: '/dashboard/stats',
      label: 'Fetch dashboard stats',
      Icon: BarChart3,
      requiredRoles: ['viewer', 'attacker', 'admin'],
    },
  ],
});
