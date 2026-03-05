import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Home from './Home';
import * as AuthContextModule from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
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
  LayoutDashboard: () => <span data-testid="icon-dashboard" />,
  ServerCrash: () => <span data-testid="icon-server" />,
  ArrowRight: () => <span data-testid="icon-arrow-right" />,
  ShieldAlert: () => <span data-testid="icon-shield" />,
  LogIn: () => <span data-testid="icon-login" />,
}));

describe('Home Page', () => {
  it('renders login button for unauthenticated users', () => {
    const mockLogin = vi.fn();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      authenticated: false,
      login: mockLogin,
      hasRole: vi.fn(),
    } as any);

    render(<BrowserRouter><Home /></BrowserRouter>);

    const loginBtn = screen.getByText('Login to ChaO(p)s');
    expect(loginBtn).toBeInTheDocument();
    
    fireEvent.click(loginBtn);
    expect(mockLogin).toHaveBeenCalled();
  });

  it('renders attacker options', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      authenticated: true,
      login: vi.fn(),
      hasRole: (roles: string[]) => roles.includes('attacker'),
    } as any);

    render(<BrowserRouter><Home /></BrowserRouter>);

    expect(screen.getByText('Start Attack')).toBeInTheDocument();
    const createAgentBtn = screen.getByText('Create New Agent');
    expect(createAgentBtn).toBeInTheDocument();

    fireEvent.click(createAgentBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/create-agent');
  });

  it('renders viewer options', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      authenticated: true,
      login: vi.fn(),
      hasRole: (roles: string[]) => roles.includes('viewer'),
    } as any);

    render(<BrowserRouter><Home /></BrowserRouter>);

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    const expBtn = screen.getByText('Experiments');
    expect(expBtn).toBeInTheDocument();

    fireEvent.click(expBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/experiments');
  });
});
