import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ServerCrash,
  Cpu,
  Database,
  WifiHigh,
  WifiOff,
  Skull,
  Play,
  Loader2,
} from 'lucide-react';
import { AttackType } from '../../../types/attack';
import { ATTACK_REGISTRY, getAttackSchema } from '../../../config/attacks';

const IconMap: Record<string, React.ElementType> = {
  Cpu: Cpu,
  Database: Database,
  WifiHigh: WifiHigh,
  WifiOff: WifiOff,
  Skull: Skull,
};

interface AttackVectorSetupProps {
  attackType: AttackType;
  setAttackType: (type: AttackType) => void;
  configuration: Record<string, unknown>;
  handleConfigChange: (key: string, value: string) => void;
  isSubmitting: boolean;
}

export const AttackVectorSetup: React.FC<AttackVectorSetupProps> = ({
  attackType,
  setAttackType,
  configuration,
  handleConfigChange,
  isSubmitting,
}) => {
  const currentSchema = getAttackSchema(attackType);

  return (
    <div className="bg-navy-900 border border-white/10 rounded-2xl p-6 shadow-xl flex-1 flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <h2 className="text-lg font-bold text-white mb-6 uppercase tracking-wider text-sm flex items-center gap-2 relative z-10">
        <span className="w-6 h-6 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold text-xs">
          2
        </span>
        Attack Setup
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8 relative z-10">
        {Object.values(ATTACK_REGISTRY).map((schema) => {
          const isSelected = attackType === schema.type;
          const IconComponent = IconMap[schema.icon] || ServerCrash;
          return (
            <button
              key={schema.type}
              type="button"
              onClick={() => setAttackType(schema.type as AttackType)}
              className={`text-left p-4 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-white/10 border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.15)] ring-1 ring-purple-500'
                  : 'bg-black/20 border-white/5 hover:bg-white/5 hover:border-white/20'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div
                  className={`p-2 rounded-lg ${isSelected ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5 text-gray-400'}`}
                >
                  <IconComponent size={18} />
                </div>
                <h3
                  className={`font-semibold text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}
                >
                  {schema.name}
                </h3>
              </div>
              <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                {schema.description}
              </p>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="popLayout">
        {currentSchema && (
          <motion.div
            key={attackType}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative z-10"
          >
            <div className="p-6 rounded-xl bg-black/30 border border-white/5">
              <h3 className="font-semibold text-white mb-4 flex items-baseline gap-2">
                Configuration Values
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(currentSchema.fields).map(([key, field]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      {field.label}
                    </label>
                    <div className="flex bg-navy-950 border border-white/10 rounded-lg overflow-hidden focus-within:ring-2 focus-within:border-transparent focus-within:ring-purple-500/50 transition-all">
                      <input
                        required
                        type={field.type}
                        placeholder={`Enter ${field.label.toLowerCase()}...`}
                        value={(configuration[key] as string | number) ?? ''}
                        onChange={(e) =>
                          handleConfigChange(key, e.target.value)
                        }
                        className="flex-1 bg-transparent text-white px-3 py-2.5 focus:outline-none text-sm min-w-0"
                      />
                      {field.unit && (
                        <div className="flex items-center px-3 border-l border-white/10 bg-white/5 text-gray-400 text-xs font-medium shrink-0 pointer-events-none">
                          {field.unit}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 flex justify-end relative z-10">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex items-center justify-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl text-white font-bold shadow-[0_0_30px_rgba(99,102,241,0.25)] transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Launching...
            </>
          ) : (
            <>
              <Play size={18} className="fill-white" />
              Launch Attack
            </>
          )}
        </button>
      </div>
    </div>
  );
};
