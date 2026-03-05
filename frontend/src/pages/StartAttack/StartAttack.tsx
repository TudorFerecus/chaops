import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ServerCrash } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/axios';
import { AttackType, StartAttackRequest } from '../../types/attack';
import { getAttackSchema } from '../../config/attacks';
import { Agent } from '../../types/agent';
import { TargetEnvironment } from './components/TargetEnvironment';
import { AttackVectorSetup } from './components/AttackVectorSetup';

const StartAttack: React.FC = () => {
  const navigate = useNavigate();

  const [agents, setAgents] = useState<Agent[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [agentId, setAgentId] = useState<string>('');
  const [targetContainerName, setTargetContainerName] = useState<string>('');
  const [attackType, setAttackType] = useState<AttackType>('CPU_STRESS');
  const [configuration, setConfiguration] = useState<Record<string, unknown>>(
    {},
  );

  useEffect(() => {
    const fetchAgents = async () => {
      try {
        const res = await apiClient.get('/agents');
        setAgents(res.data || []);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load available agents');
      } finally {
        setLoadingAgents(false);
      }
    };
    fetchAgents();
  }, []);

  useEffect(() => {
    const schema = getAttackSchema(attackType);
    if (schema) {
      const initialConfig: Record<string, unknown> = {};
      Object.keys(schema.fields).forEach((key) => {
        initialConfig[key] =
          schema.fields[key].default !== undefined
            ? schema.fields[key].default
            : '';
      });
      setConfiguration(initialConfig);
    }
  }, [attackType]);

  const handleConfigChange = (key: string, value: string) => {
    setConfiguration((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!agentId || !targetContainerName || !attackType) {
      toast.error('Please fill in all target details');
      return;
    }

    const schema = getAttackSchema(attackType);
    if (!schema) return;

    const parsedConfig: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(configuration)) {
      if (value === '' || value === undefined) {
        toast.error(`Missing configuration for: ${schema.fields[key].label}`);
        return;
      }
      if (!isNaN(Number(value)) && String(value).trim() !== '') {
        parsedConfig[key] = Number(value);
      } else {
        parsedConfig[key] = value;
      }
    }

    const payload: StartAttackRequest = {
      agentId,
      targetContainerName,
      attackType,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      configuration: parsedConfig as any,
    };

    try {
      setIsSubmitting(true);
      const res = await apiClient.post('/experiments', payload);
      toast.success(
        `Attack initiated successfully (ID: ${res.data.jobId || 'N/A'})`,
      );
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as any;
      toast.error(
        error.response?.data?.message || 'Failed to start attack experiment',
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
            <ServerCrash className="text-purple-400" size={32} />
            Start New Attack
          </h1>
          <p className="text-gray-400 text-lg">
            Select an agent, specify a target container, and configure the
            attack config to simulate chaos.
          </p>
        </motion.div>

        <form
          onSubmit={handleLaunch}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-4"
          >
            <TargetEnvironment
              agents={agents}
              loadingAgents={loadingAgents}
              agentId={agentId}
              setAgentId={setAgentId}
              targetContainerName={targetContainerName}
              setTargetContainerName={setTargetContainerName}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-8 flex flex-col"
          >
            <AttackVectorSetup
              attackType={attackType}
              setAttackType={setAttackType}
              configuration={configuration}
              handleConfigChange={handleConfigChange}
              isSubmitting={isSubmitting}
            />
          </motion.div>
        </form>
      </div>
    </div>
  );
};

export default StartAttack;
