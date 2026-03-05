import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tab, Ep } from '../types';
import { METHOD_CLS, TabIcons, TabLabels } from '../constants';
import { useAuth } from '../../../context/AuthContext';
import { Lock } from 'lucide-react';

interface EndpointListProps {
  activeTab: Tab;
  groups: Record<Tab, Ep[]>;
  selectedEp: Ep | null;
  onSelectEndpoint: (ep: Ep) => void;
}

export const EndpointList: React.FC<EndpointListProps> = ({
  activeTab,
  groups,
  selectedEp,
  onSelectEndpoint,
}) => {
  const { hasRole } = useAuth();

  return (
    <AnimatePresence mode="popLayout">
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        className="flex-1 bg-navy-900 border border-white/8 rounded-3xl p-6 shadow-2xl"
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-gray-600 mb-5 flex items-center gap-2">
          {React.createElement(TabIcons[activeTab], { size: 13 })}
          {TabLabels[activeTab]} endpoints
        </p>

        <div className="flex flex-col gap-2.5">
          {groups[activeTab].map((ep) => {
            const isSelected = selectedEp?.id === ep.id;
            const isAllowed = !ep.requiredRoles || hasRole(ep.requiredRoles);

            return (
              <motion.button
                key={ep.id}
                onClick={() => isAllowed && onSelectEndpoint(ep)}
                whileHover={isAllowed ? { x: 5 } : {}}
                whileTap={isAllowed ? { scale: 0.98 } : {}}
                disabled={!isAllowed}
                className={`flex items-center gap-3.5 p-3.5 rounded-xl border transition-all duration-200 group text-left w-full
                  ${
                    !isAllowed
                      ? 'opacity-50 cursor-not-allowed bg-white/2 border-white/5'
                      : isSelected
                        ? 'bg-white/10 border-white/20'
                        : 'bg-white/3 hover:bg-white/7 border-white/5 hover:border-white/12'
                  }`}
              >
                <span
                  className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg min-w-[58px] text-center ${METHOD_CLS[ep.method]}`}
                >
                  {ep.method}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-mono text-xs text-gray-300 truncate">
                    {ep.displayPath}
                  </div>
                  <div className="text-[11px] text-gray-500 transition-colors">
                    {ep.label}
                  </div>
                </div>
                {!isAllowed ? (
                  <Lock size={14} className="text-rose-500/70 shrink-0" />
                ) : (
                  <ep.Icon
                    size={14}
                    className="text-gray-600 shrink-0 transition-colors"
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
