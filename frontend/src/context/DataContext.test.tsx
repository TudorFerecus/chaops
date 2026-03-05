import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { DataProvider, useData } from './DataContext';
import { apiClient } from '../api/axios';
import React from 'react';

vi.mock('../api/axios', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
  },
}));

describe('DataContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('provides initial state and fetches data successfully', async () => {
    const mockData = { activeAttacks: 1 };
    (apiClient.get as any).mockResolvedValueOnce({ data: mockData });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DataProvider>{children}</DataProvider>
    );

    const { result } = renderHook(() => useData(), { wrapper });

    expect(result.current.dashboardStats).toBeNull();
    expect(result.current.loading).toBe(false);

    await act(async () => {
      await result.current.fetchDashboardStats();
    });

    expect(apiClient.get).toHaveBeenCalledWith('/dashboard/stats');
    expect(result.current.dashboardStats).toEqual(mockData);
    expect(result.current.loading).toBe(false);
  });

  it('handles error when fetching data', async () => {
    (apiClient.get as any).mockRejectedValueOnce(new Error('Network error'));

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <DataProvider>{children}</DataProvider>
    );

    const { result } = renderHook(() => useData(), { wrapper });

    await act(async () => {
      await result.current.fetchDashboardStats();
    });

    expect(result.current.error).toBe('Could not load dashboard data.');
    expect(result.current.dashboardStats).toBeNull();
  });
});
