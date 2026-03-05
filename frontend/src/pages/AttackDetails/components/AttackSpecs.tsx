import React from 'react';
import { motion } from 'framer-motion';
import { Server, User, KeySquare } from 'lucide-react';
import { AttackDetail } from '../../../types/attack';
import { getAttackSchema } from '../../../config/attacks';

interface AttackSpecsProps {
  attack: AttackDetail;
}

export const AttackSpecs: React.FC<AttackSpecsProps> = ({ attack }) => {
  const { agentName, agentIp, createdByEmail, configuration, type } = attack;
  const configSchema = getAttackSchema(type);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 }}
      className="space-y-6"
    >
      <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-widest mb-6 flex items-center gap-2">
          <Server size={16} className="text-blue-400" />
          Execution Node
        </h3>
        <div className="space-y-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Agent Identifier</p>
            <p className="text-sm font-medium text-white break-all">
              {agentName}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Agent IP Address</p>
            <p className="text-sm font-mono text-blue-300">{agentIp}</p>
          </div>
          <div className="pt-4 mt-4 border-t border-white/5">
            <p className="text-xs text-gray-500 mb-1 flex items-center gap-2">
              <User size={12} />
              Requested By
            </p>
            <p className="text-sm text-gray-300">{createdByEmail}</p>
          </div>
        </div>
      </div>

      <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl">
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-widest mb-6 flex items-center gap-2">
          <KeySquare size={16} className="text-purple-400" />
          Configuration Limits
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(configuration).map(([k, v]) => {
            const fieldDef = configSchema?.fields[k] || { label: k, unit: '' };
            return (
              <div
                key={k}
                className="bg-black/20 p-4 rounded-xl border border-white/5"
              >
                <p className="text-xs text-gray-500 mb-2">{fieldDef.label}</p>
                <p
                  className="text-xl font-bold text-white flex items-baseline gap-1 truncate"
                  title={String(v)}
                >
                  {String(v)}
                  {fieldDef.unit && (
                    <span className="text-sm font-normal text-gray-500">
                      {fieldDef.unit}
                    </span>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
