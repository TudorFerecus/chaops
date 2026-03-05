import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Navbar from './Navbar';
import * as AuthContextModule from '../../context/AuthContext';
import { BrowserRouter } from 'react-router-dom';
import React from 'react';

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

describe('Navbar', () => {
  const renderNavbar = () => {
    return render(
      <BrowserRouter>
        <Navbar />
      </BrowserRouter>
    );
  };

  it('shows Login button when not authenticated', () => {
    const loginMock = vi.fn();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      initialized: true,
      authenticated: false,
      token: undefined,
      hasRole: vi.fn(),
      login: loginMock,
      logout: vi.fn(),
    });

    renderNavbar();
    
    const loginBtn = screen.getByText('Log In');
    expect(loginBtn).toBeInTheDocument();
    
    fireEvent.click(loginBtn);
    expect(loginMock).toHaveBeenCalled();
  });

  it('shows role-based links and Logout button when authenticated', () => {
    const logoutMock = vi.fn();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      initialized: true,
      authenticated: true,
      token: 'token',
      hasRole: (roles) => roles.includes('viewer') || roles.includes('attacker'),
      login: vi.fn(),
      logout: logoutMock,
    });

    renderNavbar();
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Attacks')).toBeInTheDocument();
    expect(screen.getByText('Start Attack')).toBeInTheDocument();
    
    const logoutBtn = screen.getByText('Log Out');
    expect(logoutBtn).toBeInTheDocument();
    
    fireEvent.click(logoutBtn);
    expect(logoutMock).toHaveBeenCalled();
  });

  it('hides links for which the user lacks roles', () => {
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      initialized: true,
      authenticated: true,
      token: 'token',
      hasRole: (roles) => roles.includes('viewer'),
      login: vi.fn(),
      logout: vi.fn(),
    });

    renderNavbar();
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Attacks')).toBeInTheDocument();
    
    expect(screen.queryByText('Start Attack')).not.toBeInTheDocument();
    expect(screen.queryByText('API Testing')).not.toBeInTheDocument();
  });
});
