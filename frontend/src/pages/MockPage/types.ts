import React from 'react';
import { LucideProps } from 'lucide-react';

export type Tab = 'agents' | 'experiments' | 'dashboard';
export type Method = 'GET' | 'POST' | 'DELETE';

export interface Ep {
  id: string;
  method: Method;
  path: (id: string) => string;
  displayPath: string;
  label: string;
  Icon: React.FC<LucideProps>;
  requiresBody?: boolean;
  defaultBody?: unknown;
  requiredRoles?: string[];
}
