import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';
import React from 'react';

vi.mock('../config/keycloak', () => {
  return {
    default: {
      init: vi.fn().mockResolvedValue(true),
      login: vi.fn(),
      logout: vi.fn(),
      updateToken: vi.fn(),
      realmAccess: { roles: ['viewer', 'attacker'] },
      token: 'mocked-token',
    }
  };
});

describe('AuthContext', () => {
  it('provides the correct initial state before initialization', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AuthProvider>{children}</AuthProvider>
    );
    let result: any;
    
    act(() => {
      const hookResult = renderHook(() => useAuth(), { wrapper });
      result = hookResult.result;
    });

    expect(result.current.login).toBeDefined();
    expect(result.current.logout).toBeDefined();
  });
});
