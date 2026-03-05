import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import RoleProtectedRoute from './RoleProtectedRoute';
import * as AuthContextModule from '../../context/AuthContext';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('RoleProtectedRoute', () => {
  it('renders children when user has required role', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      initialized: true,
      authenticated: true,
      hasRole: () => true,
      token: 'mock-token',
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <div data-testid="protected-content">Protected Content</div>
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('protected-content')).toBeInTheDocument();
  });

  it('redirects to dashboard when user lacks required role', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      initialized: true,
      authenticated: true,
      hasRole: () => false,
      token: 'mock-token',
      login: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/dashboard" element={<div data-testid="dashboard">Dashboard</div>} />
          <Route
            path="/protected"
            element={
              <RoleProtectedRoute allowedRoles={['admin']}>
                <div>Protected Content</div>
              </RoleProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByTestId('dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});
