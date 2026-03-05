import React, { createContext, useContext, useState } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../api/axios';
import { DashboardStats } from '../types/dashboard';

interface DataContextType {
  dashboardStats: DashboardStats | null;
  loading: boolean;
  error: string | null;
  fetchDashboardStats: (forceRefresh?: boolean) => Promise<void>;
}

const DataContext = createContext<DataContextType>({
  dashboardStats: null,
  loading: false,
  error: null,
  fetchDashboardStats: async () => {},
});

// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => useContext(DataContext);

interface DataProviderProps {
  children: React.ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(
    null,
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardStats = async (forceRefresh = false) => {
    if (!forceRefresh && dashboardStats) return;

    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<DashboardStats>('/dashboard/stats');
      setDashboardStats(response.data);
    } catch (err: unknown) {
      console.error('Failed to fetch dashboard stats', err);
      const errorMessage = 'Could not load dashboard data.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DataContext.Provider
      value={{
        dashboardStats,
        loading,
        error,
        fetchDashboardStats,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};
