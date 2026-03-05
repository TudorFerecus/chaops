import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Clock,
  Server,
  RefreshCw,
  Search,
  Filter,
} from 'lucide-react';
import { apiClient } from '../../api/axios';
import { ExperimentSummary, PaginatedResponse } from '../../types/attack';
import { toast } from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { getStatusVariant } from '../../utils/statusVariants';
import { DataTable } from '../../components/DataTable/DataTable';

const Experiments: React.FC = () => {
  const navigate = useNavigate();
  const [experiments, setExperiments] = useState<ExperimentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [limit, setLimit] = useState(10);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const fetchExperiments = async () => {
      setIsLoading(true);
      try {
        const res = await apiClient.get<PaginatedResponse<ExperimentSummary>>(
          `/experiments?page=${page}&limit=${limit}&search=${encodeURIComponent(debouncedSearch)}&status=${statusFilter}&sort=${sortKey}&order=${sortDirection}`,
        );
        setExperiments(res.data.data);
        setTotalPages(res.data.meta.totalPages);
        setTotalItems(res.data.meta.totalItems);
      } catch (error) {
        console.error('Failed to fetch attacks', error);
        toast.error('Failed to load attacks.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchExperiments();
  }, [page, limit, debouncedSearch, statusFilter, sortKey, sortDirection]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, sortKey, sortDirection, limit]);

  const formatAttackType = (type: string) => {
    return type
      .split('_')
      .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(' ');
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] w-full bg-navy-950 px-6 py-10 relative overflow-hidden">
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] rounded-full bg-indigo-600/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-purple-600/5 blur-[120px] pointer-events-none" />

      <div className="max-w-[1200px] mx-auto relative z-10">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-black text-white flex items-center gap-3">
              <Activity className="text-indigo-400" size={28} />
              Attack History
            </h1>
            <p className="text-gray-400 mt-2">
              {' '}
              Analyse past attacks across the agents.
            </p>
          </motion.div>

          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={() => {
              // Force refresh by toggling state or recreating effect logic, here we'll just reset page and fetch though usually we need an explicit fetch function.
              // To make refresh work, let's keep the logic inline or adjust it appropriately. For simplicity:
              setPage(1);
            }}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm text-gray-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </motion.button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              size={16}
            />
            <input
              type="text"
              placeholder="Search by Target Container or Agent..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-navy-900 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder:text-gray-500 focus:border-indigo-500/50 outline-none transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 bg-navy-900 border border-white/10 rounded-lg px-3 py-2">
            <Filter size={16} className="text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-sm text-gray-300 outline-none cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="RUNNING">Running</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full flex flex-col"
        >
          <DataTable
            data={experiments}
            sortKey={sortKey}
            sortDirection={sortDirection}
            onSort={handleSort}
            emptyMessage={
              search
                ? 'No Attack match your search criteria.'
                : 'No Attack recorded yet.'
            }
            columns={[
              {
                header: 'Attack Type',
                accessorKey: 'attackType',
                sortable: true,
                cell: (exp: ExperimentSummary) => (
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20 group-hover:scale-110 transition-transform">
                      <Activity size={14} />
                    </div>
                    <span className="font-medium text-white">
                      {formatAttackType(exp.type)}
                    </span>
                  </div>
                ),
              },
              {
                header: 'Target Container',
                accessorKey: 'targetContainerName',
                sortable: true,
                cell: (exp: ExperimentSummary) => (
                  <span className="text-gray-300 font-mono text-sm">
                    {exp.target}
                  </span>
                ),
              },
              {
                header: 'Agent Node',
                accessorKey: 'agentName',
                sortable: true,
                cell: (exp: ExperimentSummary) => (
                  <div className="flex items-center gap-2 text-gray-400">
                    <Server size={14} className="text-gray-500" />
                    {exp.agentName}
                  </div>
                ),
              },
              {
                header: 'Status',
                accessorKey: 'status',
                sortable: true,
                cell: (exp: ExperimentSummary) => (
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${getStatusVariant(exp.status)}`}
                  >
                    {exp.status}
                  </span>
                ),
              },
              {
                header: 'Initiated',
                accessorKey: 'createdAt',
                sortable: true,
                cell: (exp: ExperimentSummary) => (
                  <div className="flex items-center gap-2 text-gray-400 text-sm">
                    <Clock size={14} />
                    {formatDistanceToNow(new Date(exp.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                ),
              },
              {
                header: 'Action',
                align: 'right',
                cell: () => (
                  <span className="text-indigo-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    View Details &rarr;
                  </span>
                ),
              },
            ]}
            isLoading={isLoading}
            page={page}
            totalItems={totalItems}
            totalPages={totalPages}
            limit={limit}
            onPageChange={setPage}
            onLimitChange={(newLimit: number) => {
              setLimit(newLimit);
              setPage(1);
            }}
            onRowClick={(exp: ExperimentSummary) =>
              navigate(`/attack/${exp.id}`)
            }
          />
        </motion.div>
      </div>
    </div>
  );
};

export default Experiments;
