import { motion } from 'framer-motion';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  colorClass: string;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  colorClass,
  delay = 0,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.3 }}
    whileHover={{ y: -2 }}
    className="bg-navy-900 border border-white/8 rounded-2xl p-6 shadow-xl relative overflow-hidden group"
  >
    <div
      className={`absolute top-0 right-0 w-32 h-32 blur-3xl rounded-full opacity-10 transition-opacity group-hover:opacity-20 ${colorClass}`}
    />
    <div className="flex justify-between items-start mb-4 relative z-10">
      <h3 className="text-gray-400 font-medium tracking-wide text-sm">
        {title}
      </h3>
      <div className={`p-2 rounded-lg bg-white/5 ${colorClass}`}>
        <Icon size={18} />
      </div>
    </div>
    <div className="relative z-10">
      <h2 className="text-3xl font-bold text-white mb-1">{value}</h2>
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  </motion.div>
);
