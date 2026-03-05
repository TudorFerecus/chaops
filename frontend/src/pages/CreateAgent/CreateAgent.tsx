import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Terminal,
  Check,
  Copy,
  Server,
  Info,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/axios';
import { CreateAgentRequest, CreateAgentResponse } from '../../types/agent';

const CreateAgent: React.FC = () => {
  const navigate = useNavigate();
  const [agentName, setAgentName] = useState('');
  const [agentPort, setAgentPort] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isCreated, setIsCreated] = useState(false);
  const [dockerCommand, setDockerCommand] = useState('');

  const handleCopy = async () => {
    if (!dockerCommand) return;
    try {
      await navigator.clipboard.writeText(dockerCommand);
      setIsCopied(true);
      toast.success('Command copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      toast.error('Failed to copy to clipboard.');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agentName.trim() || !agentPort.trim()) {
      toast.error('Please enter both name and port.');
      return;
    }

    const portNum = parseInt(agentPort, 10);
    if (isNaN(portNum) || portNum <= 0 || portNum > 65535) {
      toast.error('Please enter a valid port number (1-65535).');
      return;
    }

    const payload: CreateAgentRequest = {
      agentName: agentName.trim(),
      agentPort: portNum,
    };

    try {
      setIsSubmitting(true);
      const res = await apiClient.post<CreateAgentResponse>('/agents', payload);

      setDockerCommand(res.data.dockerCommand);
      toast.success('Agent registered successfully!');
      setIsCreated(true);
    } catch (err) {
      console.error(err);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as any;
      toast.error(
        error.response?.data?.message ||
          'Failed to register the agent. It may already exist.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-navy-950 px-6 md:px-10 py-10 relative overflow-x-hidden">
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-[1200px] mx-auto relative z-10">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium"
        >
          <ChevronLeft size={16} />
          Return
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="text-4xl font-black tracking-tight text-white mb-2 flex items-center gap-4">
            <Terminal className="text-blue-400" size={32} />
            Create New Agent
          </h1>
          <p className="text-gray-400 text-lg">
            Create a new agent in your network and deploy it to the system with
            the target containers.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-5 flex flex-col h-full"
          >
            <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden flex-1">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2 relative z-10">
                <span className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                  1
                </span>
                Agent Identity
              </h2>

              <form onSubmit={handleCreate} className="space-y-6 relative z-10">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Agent Name
                  </label>
                  <input
                    type="text"
                    required
                    disabled={isCreated}
                    placeholder="e.g. chaos-agent"
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow disabled:opacity-50"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    A unique identifier for this agent.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Listener Port
                  </label>
                  <input
                    type="number"
                    required
                    disabled={isCreated}
                    placeholder="3000"
                    min="1"
                    max="65535"
                    value={agentPort}
                    onChange={(e) => setAgentPort(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow disabled:opacity-50"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    The port the agent container will expose for incoming
                    instructions.
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  {!isCreated ? (
                    <motion.button
                      key="create-btn"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full group flex items-center justify-center gap-2 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-xl text-white font-bold shadow-[0_0_30px_rgba(79,70,229,0.25)] transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? 'Registering...' : 'Register Agent'}
                    </motion.button>
                  ) : (
                    <motion.div
                      key="success-msg"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full flex items-center justify-center gap-3 px-8 py-3.5 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 font-medium"
                    >
                      <ShieldCheck size={20} />
                      Agent Registered
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-7 flex flex-col"
          >
            <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl flex-1 relative overflow-hidden flex flex-col">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2 relative z-10">
                <span className="w-6 h-6 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">
                  2
                </span>
                Run Setup Command
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 relative z-10">
                <div
                  className={`p-4 rounded-xl border transition-colors ${isCreated ? 'bg-blue-500/10 border-blue-500/30' : 'bg-black/20 border-white/5'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 ${isCreated ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-gray-500'}`}
                  >
                    <Server size={16} />
                  </div>
                  <h4
                    className={`text-sm font-semibold mb-1 ${isCreated ? 'text-white' : 'text-gray-400'}`}
                  >
                    1. Run Command
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Paste the generated secure string into your target machine.
                  </p>
                </div>
                <div
                  className={`p-4 rounded-xl border transition-colors ${isCreated ? 'bg-purple-500/10 border-purple-500/30' : 'bg-black/20 border-white/5'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 ${isCreated ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5 text-gray-500'}`}
                  >
                    <ShieldCheck size={16} />
                  </div>
                  <h4
                    className={`text-sm font-semibold mb-1 ${isCreated ? 'text-white' : 'text-gray-400'}`}
                  >
                    2. Agent Bootstraps
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Daemon pulls the image and injects your private Auth Secret.
                  </p>
                </div>
                <div
                  className={`p-4 rounded-xl border transition-colors ${isCreated ? 'bg-green-500/10 border-green-500/30' : 'bg-black/20 border-white/5'}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center mb-3 ${isCreated ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-gray-500'}`}
                  >
                    <Info size={16} />
                  </div>
                  <h4
                    className={`text-sm font-semibold mb-1 ${isCreated ? 'text-white' : 'text-gray-400'}`}
                  >
                    3. Check Status
                  </h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Return to the dashboard to see the agent securely online.
                  </p>
                </div>
              </div>

              {/* Terminal Snippet */}
              <div className="relative group flex-1 flex flex-col z-10 w-full">
                <div className="flex items-center justify-between bg-black/60 px-4 py-2 rounded-t-xl border border-white/10 border-b-0 w-full">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                  </div>
                  {isCreated && (
                    <button
                      onClick={handleCopy}
                      className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-xs font-medium"
                    >
                      {isCopied ? (
                        <Check size={14} className="text-green-400" />
                      ) : (
                        <Copy size={14} />
                      )}
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>

                <div className="bg-[#0D1117] relative p-6 rounded-b-xl border border-white/10 font-mono text-sm overflow-hidden flex-1 shadow-inner w-full min-h-[150px]">
                  {!isCreated ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-black/40 backdrop-blur-sm z-20">
                      <Lock size={24} className="mb-3 opacity-50" />
                      <p className="font-sans text-sm font-medium">
                        Register agent to generate secure command
                      </p>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full w-full relative z-10 overflow-x-auto"
                    >
                      <div className="absolute inset-0 bg-green-400/5 opacity-0 hover:opacity-100 transition-opacity pointer-events-none duration-500" />
                      <pre className="whitespace-pre-wrap break-all leading-relaxed text-green-400">
                        {dockerCommand}
                      </pre>
                    </motion.div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CreateAgent;
