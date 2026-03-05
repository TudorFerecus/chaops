import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { apiClient } from '../../api/axios';
import { AttackDetail } from '../../types/attack';
import { toast } from 'react-hot-toast';

import { AttackHeader } from './components/AttackHeader';
import { AttackSpecs } from './components/AttackSpecs';
import { AttackLogs } from './components/AttackLogs';

const AttackDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [attack, setAttack] = useState<AttackDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAttack = async () => {
      if (!id) return;
      try {
        const res = await apiClient.get(`/experiments/${id}`);
        setAttack(res.data);
      } catch (error) {
        console.error(error);
        toast.error('Failed to load attack information');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchAttack();
  }, [id, navigate]);

  if (loading || !attack) {
    return (
      <div className="min-h-[calc(100vh-64px)] w-full flex flex-col items-center justify-center bg-navy-950">
        <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-purple-500 animate-spin mb-4" />
        <span className="text-sm text-gray-400 font-mono tracking-widest uppercase">
          Initializing Secure Link...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-navy-950 px-6 md:px-10 py-10 relative overflow-x-hidden">
      <div className="fixed top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/4 w-[600px] h-[600px] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-[1400px] mx-auto relative z-10">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8 text-sm font-medium"
        >
          <ChevronLeft size={16} />
          Return to Dashboard
        </motion.button>

        <AttackHeader attack={attack} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <AttackSpecs attack={attack} />
          <AttackLogs logs={attack.logs} />
        </div>
      </div>
    </div>
  );
};

export default AttackDetails;
