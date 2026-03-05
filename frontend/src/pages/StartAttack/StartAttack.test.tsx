import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import StartAttack from './StartAttack';
import { apiClient } from '../../api/axios';
import React from 'react';

vi.mock('../../api/axios', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock('lucide-react', () => ({
  ServerCrash: () => <span data-testid="icon-server" />,
  ChevronLeft: () => <span data-testid="icon-chevron" />,
  Cpu: () => <span data-testid="icon-cpu" />,
  Database: () => <span data-testid="icon-db" />,
  WifiHigh: () => <span data-testid="icon-wifi-high" />,
  WifiOff: () => <span data-testid="icon-wifi-off" />,
  Skull: () => <span data-testid="icon-skull" />,
  Play: () => <span data-testid="icon-play" />,
  Loader2: () => <span data-testid="icon-loader" />,
}));

describe('StartAttack Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (apiClient.get as any).mockResolvedValue({
      data: [{ id: 'agent-1', name: 'Test Agent' }],
    });
  });

  it('renders correctly and fetches agents', async () => {
    render(
      <BrowserRouter>
        <StartAttack />
      </BrowserRouter>
    );

    expect(screen.getByText('Start New Attack')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(apiClient.get).toHaveBeenCalledWith('/agents');
      expect(screen.getByText('Test Agent')).toBeInTheDocument();
    });
  });

  it('validates empty form submissions', async () => {
    render(
      <BrowserRouter>
        <StartAttack />
      </BrowserRouter>
    );
    
    const submitBtn = screen.getByRole('button', { name: /Launch Attack/i });
    fireEvent.click(submitBtn);

    expect(submitBtn).toBeInTheDocument();
    expect(apiClient.post).not.toHaveBeenCalled();
  });
});
