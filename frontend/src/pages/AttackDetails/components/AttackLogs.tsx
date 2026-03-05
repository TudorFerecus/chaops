import React from 'react';
import { motion } from 'framer-motion';

interface AttackLogsProps {
  logs: string;
}

export const AttackLogs: React.FC<AttackLogsProps> = ({ logs }) => {
  return (
    <div className="lg:col-span-2 relative min-h-[400px]">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="absolute inset-0 bg-[#0c101a] border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
      >
        <div className="bg-[#151b2b] px-4 py-3 border-b border-white/10 flex items-center gap-3 shrink-0">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500/80" />
            <div className="w-3 h-3 rounded-full bg-amber-500/80" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs text-gray-400 font-mono ml-2">
            bash - session
          </span>
        </div>
        <div
          className="flex-1 p-4 overflow-y-auto text-xs font-mono leading-relaxed"
          style={{
            scrollbarColor: '#334155 transparent',
            scrollbarWidth: 'thin',
          }}
        >
          <pre className="text-gray-300 whitespace-pre-wrap break-words">
            {logs.split('\n').map((line, idx) => {
              let coloredLine = <>{line}</>;
              if (line.includes('[INFO]')) {
                coloredLine = (
                  <>
                    <span className="text-blue-400">[INFO]</span>
                    {line.split('[INFO]')[1]}
                  </>
                );
              } else if (line.includes('[START]')) {
                coloredLine = (
                  <>
                    <span className="text-purple-400">[START]</span>
                    {line.split('[START]')[1]}
                  </>
                );
              } else if (line.includes('[SUCCESS]')) {
                coloredLine = (
                  <>
                    <span className="text-emerald-400">[SUCCESS]</span>
                    {line.split('[SUCCESS]')[1]}
                  </>
                );
              } else if (
                line.includes('[FAILED]') ||
                line.includes('[ERROR]')
              ) {
                coloredLine = (
                  <>
                    <span className="text-rose-400">
                      {line.match(/\[(FAILED|ERROR)\]/)?.[0] || '[ERROR]'}
                    </span>
                    {line.substring(line.indexOf(']') + 1)}
                  </>
                );
              } else if (line.startsWith('---')) {
                coloredLine = <span className="text-gray-500">{line}</span>;
              }

              return (
                <div
                  key={idx}
                  className="hover:bg-white/5 px-2 py-0.5 rounded -mx-2 transition-colors"
                >
                  {coloredLine}
                </div>
              );
            })}
          </pre>
        </div>
      </motion.div>
    </div>
  );
};
