import React from 'react';
import { motion } from 'framer-motion';
import { Code2, SendHorizontal } from 'lucide-react';

interface RequestBodyEditorProps {
  requestBody: string;
  setRequestBody: (body: string) => void;
  onSend: () => void;
}

export const RequestBodyEditor: React.FC<RequestBodyEditorProps> = ({
  requestBody,
  setRequestBody,
  onSend,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="bg-[#05050f] border border-white/8 rounded-3xl overflow-hidden flex flex-col shadow-2xl"
    >
      <div className="flex items-center justify-between px-5 py-3 bg-white/3 border-b border-white/6">
        <div className="flex items-center gap-2 font-mono text-[11px] text-gray-400">
          <Code2 size={13} />
          Request Body (JSON)
        </div>
        <button
          onClick={onSend}
          className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors"
        >
          <SendHorizontal size={14} /> Send
        </button>
      </div>
      <textarea
        value={requestBody}
        onChange={(e) => setRequestBody(e.target.value)}
        className="flex-1 w-full h-48 bg-transparent text-emerald-300 font-mono text-sm p-6 outline-none resize-none placeholder-gray-700"
        spellCheck={false}
      />
    </motion.div>
  );
};
