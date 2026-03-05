import React from 'react';
import { motion } from 'framer-motion';
import { Tab } from '../types';
import { TAB_ACTIVE, TabIcons, TabLabels } from '../constants';

interface TabNavigationProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  setActiveTab,
}) => {
  return (
    <div className="grid grid-cols-3 gap-2">
      {(['agents', 'experiments', 'dashboard'] as Tab[]).map((id) => {
        const Icon = TabIcons[id];
        const isActive = activeTab === id;
        return (
          <motion.button
            key={id}
            onClick={() => setActiveTab(id)}
            whileTap={{ scale: 0.95 }}
            className={`flex flex-col items-center gap-2 py-5 px-2 rounded-2xl border text-xs font-semibold transition-all duration-300 relative overflow-hidden
      ${isActive ? TAB_ACTIVE[id] : 'bg-white/3 border-white/5 text-gray-500 hover:bg-white/6 hover:text-gray-300'}`}
          >
            <Icon size={20} />
            {TabLabels[id]}
          </motion.button>
        );
      })}
    </div>
  );
};
