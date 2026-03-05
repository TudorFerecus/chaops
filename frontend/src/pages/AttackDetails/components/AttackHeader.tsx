import React from 'react';
import { motion } from 'framer-motion';
import { Activity, CheckCircle2, XCircle } from 'lucide-react';
import { AttackDetail } from '../../../types/attack';
import { getAttackSchema } from '../../../config/attacks';
import { getStatusVariant } from '../../../utils/statusVariants';

interface AttackHeaderProps {
  attack: AttackDetail;
}

export const AttackHeader: React.FC<AttackHeaderProps> = ({ attack }) => {
  const { id, type, target, agentName, status, createdAt, endedAt } = attack;
  const configSchema = getAttackSchema(type);
  const attackTitle = configSchema?.name || type.replace('_', ' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-white/10"
    >
      <div>
        <div className="flex items-center gap-3 mb-3">
          <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-md font-mono text-xs text-gray-400">
            {id}
          </span>
          <span
            className={`px-3 py-1 flex items-center gap-1.5 rounded-md text-xs font-bold uppercase tracking-wider ${getStatusVariant(status)}`}
          >
            {status === 'COMPLETED' && <CheckCircle2 size={12} />}
            {status === 'FAILED' && <XCircle size={12} />}
            {status === 'RUNNING' && <Activity size={12} />}
            {status}
          </span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
          {attackTitle}
        </h1>
        <p className="text-gray-400 text-lg">
          Targeting{' '}
          <span className="text-purple-300 font-mono text-base">{target}</span>{' '}
          via {agentName}
        </p>
      </div>

      <div className="flex gap-4">
        <div className="text-right">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
            Started At
          </p>
          <p className="text-base text-gray-200 font-mono">
            {new Date(createdAt).toLocaleString()}
          </p>
        </div>
        {endedAt && (
          <div className="text-right pl-4 border-l border-white/10">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-1">
              Duration
            </p>
            <p className="text-base text-gray-200 font-mono">
              {Math.round(
                (new Date(endedAt).getTime() - new Date(createdAt).getTime()) /
                  1000,
              )}
              s
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
