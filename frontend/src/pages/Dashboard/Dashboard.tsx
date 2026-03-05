import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Activity,
  FlaskConical,
  CheckCircle2,
  XCircle,
  Clock,
  Server,
  MonitorPlay,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { StatCard } from './components/StatCard';
import { getStatusVariant } from '../../utils/statusVariants';
import { DataTable } from '../../components/DataTable/DataTable';
import { apiClient } from '../../api/axios';
import { ExperimentSummary, PaginatedResponse } from '../../types/attack';

const Dashboard: React.FC = () => {
  const { dashboardStats, loading, fetchDashboardStats } = useData();
  const navigate = useNavigate();

  const [activities, setActivities] = useState<ExperimentSummary[]>([]);
  const [isLoadingActivities, setIsLoadingActivities] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoadingActivities(true);
      try {
        const res = await apiClient.get<PaginatedResponse<ExperimentSummary>>(
          `/experiments?page=${page}&limit=${limit}&sort=createdAt&order=desc`
        );
        setActivities(res.data.data);
        setTotalPages(res.data.meta.totalPages);
        setTotalItems(res.data.meta.totalItems);
      } catch (error) {
        console.error('Failed to fetch recent activities', error);
      } finally {
        setIsLoadingActivities(false);
      }
    };

    fetchActivities();
  }, [page, limit]);

  if (loading && !dashboardStats) {
    return (
      <div className="min-h-[calc(100vh-64px)] w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 opacity-50">
          <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/80 animate-spin" />
          <span className="text-sm text-gray-400 font-mono tracking-widest uppercase">
            Fetching Metrics...
          </span>
        </div>
      </div>
    );
  }

  if (!dashboardStats) return null;

  const { agents, experiments } = dashboardStats;

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-navy-950 px-6 md:px-10 py-12 relative overflow-hidden">
      <div className="fixed top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-blue-600/5 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-0 left-1/4 w-[600px] h-[600px] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-10 flex items-center justify-between"
        >
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight mb-2 flex items-center gap-3">
              <Activity className="text-blue-500" />
              Overview
            </h1>
            <p className="text-gray-400 text-sm">
              Real-time metrics and chaos engineering statistics.
            </p>
          </div>
        </motion.div>

        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4 ml-1">
          Fleet Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <StatCard
            title="Total Agents"
            value={agents.total}
            icon={Server}
            colorClass="text-blue-400 bg-blue-500"
            delay={0.1}
          />
          <StatCard
            title="Online"
            value={agents.online}
            icon={CheckCircle2}
            subtitle={`${Math.round((agents.online / (agents.total || 1)) * 100)}% available`}
            colorClass="text-emerald-400 bg-emerald-500"
            delay={0.2}
          />
          <StatCard
            title="Offline"
            value={agents.offline}
            icon={XCircle}
            colorClass="text-rose-400 bg-rose-500"
            delay={0.3}
          />
        </div>

        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4 ml-1">
          Attacks Analytics
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <StatCard
            title="Total Attacks"
            value={experiments.total}
            icon={FlaskConical}
            colorClass="text-purple-400 bg-purple-500"
            delay={0.4}
          />
          <StatCard
            title="Running"
            value={experiments.running}
            icon={MonitorPlay}
            colorClass="text-sky-400 bg-sky-500"
            delay={0.5}
          />
          <StatCard
            title="Completed"
            value={experiments.completed}
            icon={CheckCircle2}
            colorClass="text-emerald-400 bg-emerald-500"
            delay={0.6}
          />
          <StatCard
            title="Failed"
            value={experiments.failed}
            icon={XCircle}
            colorClass="text-rose-400 bg-rose-500"
            delay={0.7}
          />
        </div>

        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-500 mb-4 ml-1">
          Recent Activity
        </h2>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="w-full flex"
        >
          <DataTable
            data={activities}
            columns={[
              {
                header: 'Type',
                accessorKey: 'type',
                cell: (activity: ExperimentSummary) => (
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-md border border-purple-500/20">
                    <Clock size={13} />
                    {activity.type.replace('_', ' ')}
                  </span>
                ),
              },
              {
                header: 'Target',
                accessorKey: 'target',
                cell: (activity: ExperimentSummary) => (
                  <span className="font-mono text-xs text-gray-300">
                    {activity.target}
                  </span>
                ),
              },
              {
                header: 'Node / Agent',
                accessorKey: 'agentName',
                cell: (activity: ExperimentSummary) => (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Users size={14} />
                    {activity.agentName}
                  </div>
                ),
              },
              {
                header: 'Status',
                accessorKey: 'status',
                cell: (activity: ExperimentSummary) => (
                  <span
                    className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-md ${getStatusVariant(activity.status)}`}
                  >
                    {activity.status}
                  </span>
                ),
              },
              {
                header: 'Time',
                accessorKey: 'createdAt',
                align: 'right',
                cell: (activity: ExperimentSummary) => (
                  <span className="text-sm text-gray-500 whitespace-nowrap">
                    {new Date(activity.createdAt).toLocaleString()}
                  </span>
                ),
              },
            ]}
            isLoading={isLoadingActivities}
            page={page}
            totalItems={totalItems}
            totalPages={totalPages}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit: number) => {
              setLimit(newLimit);
              setPage(1);
            }}
            limitOptions={[5, 10, 25]}
            onRowClick={(activity: ExperimentSummary) =>
              navigate(`/attack/${activity.id}`)
            }
            emptyMessage="No recent activity recorded."
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
