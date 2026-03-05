import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ServerCrash,
  ArrowRight,
  ShieldAlert,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Home: React.FC = () => {
  const { authenticated, login, hasRole } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-navy-950 flex flex-col items-center justify-center relative overflow-hidden px-6">
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="max-w-3xl text-center relative z-10"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm font-medium text-purple-300 mb-8"
        >
          <ShieldAlert size={16} />
          Chaos Engineering Platform
        </motion.div>

        <div className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-indigo-200 to-purple-500 tracking-tighter mb-6">
          ChaO(p)s
        </div>

        <p className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
          Simulate your Docker container's resilience with ease.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
          {authenticated ? (
            hasRole(['attacker']) ? (
              <>
                <Link
                  to="/start-attack"
                  className="group flex items-center justify-center gap-3 px-8 py-4 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-white font-semibold transition-all duration-200 w-full sm:w-auto hover:scale-[1.02]"
                >
                  <ServerCrash size={18} className="text-blue-400" />
                  Start Attack
                  <ArrowRight
                    size={18}
                    className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                  />
                </Link>

                <button
                  onClick={() => navigate('/create-agent')}
                  className="group flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-semibold shadow-[0_0_40px_rgba(99,102,241,0.3)] transition-all duration-200 w-full sm:w-auto hover:scale-[1.02]"
                >
                  <ServerCrash size={18} />
                  Create New Agent
                </button>
              </>
            ) : hasRole(['viewer']) ? (
              <>
                <Link
                  to="/dashboard"
                  className="group flex items-center justify-center gap-3 px-8 py-4 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-white font-semibold transition-all duration-200 w-full sm:w-auto hover:scale-[1.02]"
                >
                  <LayoutDashboard size={18} className="text-blue-400" />
                  Dashboard
                  <ArrowRight
                    size={18}
                    className="opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                  />
                </Link>

                <button
                  onClick={() => navigate('/experiments')}
                  className="group flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-semibold shadow-[0_0_40px_rgba(99,102,241,0.3)] transition-all duration-200 w-full sm:w-auto hover:scale-[1.02]"
                >
                  <ShieldAlert size={18} />
                  Experiments
                </button>
              </>
            ) : null
          ) : (
            <button
              onClick={() => login()}
              className="group flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-semibold shadow-[0_0_40px_rgba(99,102,241,0.3)] transition-all duration-200 w-full sm:w-auto hover:scale-[1.02]"
            >
              <LogIn size={18} />
              Login to ChaO(p)s
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
