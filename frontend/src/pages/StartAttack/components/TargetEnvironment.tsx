import React from 'react';
import { Loader2, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Agent } from '../../../types/agent';

interface TargetEnvironmentProps {
  agents: Agent[];
  loadingAgents: boolean;
  agentId: string;
  setAgentId: (id: string) => void;
  targetContainerName: string;
  setTargetContainerName: (name: string) => void;
}

export const TargetEnvironment: React.FC<TargetEnvironmentProps> = ({
  agents,
  loadingAgents,
  agentId,
  setAgentId,
  targetContainerName,
  setTargetContainerName,
}) => {
  const [isManualContainer, setIsManualContainer] = React.useState(false);

  const [agentDetails, setAgentDetails] = React.useState<Agent | null>(null);
  const [fetchingDetails, setFetchingDetails] = React.useState(false);

  React.useEffect(() => {
    if (!agentId) {
      setAgentDetails(null);
      return;
    }

    const fetchAgentDetails = async () => {
      setFetchingDetails(true);
      try {
        const { apiClient } = await import('../../../api/axios');
        const res = await apiClient.get(`/agents/${agentId}`);
        setAgentDetails(res.data);
      } catch (err) {
        console.error('Failed to fetch agent details', err);
      } finally {
        setFetchingDetails(false);
      }
    };

    fetchAgentDetails();
  }, [agentId]);

  const hasContainers =
    agentDetails?.containers && agentDetails.containers.length > 0;

  React.useEffect(() => {
    if (hasContainers) {
      setIsManualContainer(false);
    } else {
      setIsManualContainer(true);
    }
  }, [agentId, hasContainers]);

  return (
    <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2 relative z-10">
        <span className="w-6 h-6 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
          1
        </span>
        Target Environment
      </h2>

      <div className="space-y-5 relative z-10">
        <div>
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Select Agent
          </label>
          <div className="relative">
            <select
              required
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow disabled:opacity-50"
              disabled={loadingAgents}
            >
              <option value="" disabled>
                -- Select an active agent --
              </option>
              {agents.map((agent) => (
                <option key={agent.id} value={agent.id} disabled={agent.status === 'OFFLINE'}>
                  {agent.name} {agent.status === 'OFFLINE' ? '(offline)' : ''}
                </option>
              ))}
              {agents.length === 0 && !loadingAgents && (
                <option disabled>
                  No agents fetched (Fallback to manual input)
                </option>
              )}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
              {loadingAgents ? (
                <Loader2 size={16} className="text-gray-500 animate-spin" />
              ) : (
                <ChevronLeft size={16} className="text-gray-500 -rotate-90" />
              )}
            </div>
          </div>
          {agents.length === 0 && !loadingAgents && (
            <input
              type="text"
              placeholder="Manually input Agent ID"
              value={agentId}
              onChange={(e) => setAgentId(e.target.value)}
              className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 mt-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow"
            />
          )}
        </div>

        <AnimatePresence>
          {agentId && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 20 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              className="overflow-hidden"
            >
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-400">
                  Target Container Name
                </label>
                {fetchingDetails ? (
                  <Loader2 size={12} className="text-gray-500 animate-spin" />
                ) : hasContainers ? (
                  <button
                    type="button"
                    onClick={() => setIsManualContainer(!isManualContainer)}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    {isManualContainer ? 'Select from list' : 'Enter manually'}
                  </button>
                ) : null}
              </div>

              {!isManualContainer && hasContainers ? (
                <div className="relative">
                  <select
                    required
                    value={targetContainerName}
                    onChange={(e) => setTargetContainerName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow disabled:opacity-50"
                  >
                    <option value="" disabled>
                      -- Select a target container --
                    </option>
                    {agentDetails!.containers!.map((container) => (
                      <option
                        key={container.id}
                        value={container.name}
                        className="truncate"
                        disabled={container.state !== 'running'}
                      >
                        {container.name} ({container.state})
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronLeft
                      size={16}
                      className="text-gray-500 -rotate-90"
                    />
                  </div>
                </div>
              ) : (
                <input
                  required
                  type="text"
                  placeholder="e.g. nginx-ingress, redis-cache"
                  value={targetContainerName}
                  onChange={(e) => setTargetContainerName(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-shadow"
                  disabled={fetchingDetails}
                />
              )}
              <p className="text-xs text-gray-500 mt-2">
                The Docker container you want to affect.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
