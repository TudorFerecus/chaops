import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronRight } from 'lucide-react';

interface ResponseTerminalProps {
  loading: boolean;
  response: string | null;
}

export const ResponseTerminal: React.FC<ResponseTerminalProps> = ({
  loading,
  response,
}) => {
  const statusState = loading ? 'pending' : response ? 'done' : 'idle';
  const statusCls = {
    idle: 'bg-gray-700',
    pending: 'bg-amber-400 animate-pulse',
    done: 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]',
  };

  return (
    <div className="flex-1 min-h-[400px] bg-[#05050f] border border-white/8 rounded-3xl overflow-hidden flex flex-col shadow-2xl">
      <div className="flex items-center justify-between px-5 py-4 bg-white/3 border-b border-white/6">
        <div className="flex gap-2">
          <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(239,68,68,0.6)]" />
          <div className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.5)]" />
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" />
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-gray-600">
          <Terminal size={11} /> response payload
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px] text-gray-600">
          <div
            className={`w-2 h-2 rounded-full transition-all ${statusCls[statusState]}`}
          />
          {statusState}
        </div>
      </div>

      <div className="flex-1 p-7 overflow-auto relative terminal-grid">
        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-5 bg-[#05050f]/80 backdrop-blur z-10"
            >
              <div className="relative w-14 h-14">
                <div className="absolute inset-0 border-2 border-white/5 border-t-indigo-500 rounded-full animate-spin-slow" />
                <div className="absolute inset-2 border-2 border-white/5 border-b-violet-500 rounded-full animate-spin-reverse" />
              </div>
              <span className="text-[11px] tracking-[0.25em] text-gray-600 uppercase animate-pulse">
                Executing…
              </span>
            </motion.div>
          )}

          {!loading && !response && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center gap-4 select-none"
            >
              <div className="w-16 h-16 rounded-2xl bg-white/3 border border-white/6 flex items-center justify-center">
                <ChevronRight size={26} className="text-gray-700" />
              </div>
              <p className="text-[11px] tracking-[0.2em] text-gray-700 uppercase">
                Select an endpoint
              </p>
            </motion.div>
          )}

          {!loading && response && (
            <motion.pre
              key="response"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="font-mono text-sm text-emerald-400 leading-7 relative whitespace-pre-wrap word-break-all"
            >
              {response}
            </motion.pre>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
