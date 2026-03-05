import { describe, it, expect, vi } from 'vitest';
import { apiClient } from './axios';

vi.mock('axios', () => {
  return {
    default: {
      create: vi.fn().mockReturnValue({
        interceptors: {
          request: { use: vi.fn(), eager: vi.fn() },
          response: { use: vi.fn(), eager: vi.fn() }
        },
        get: vi.fn().mockResolvedValue({ data: { message: 'Success' } }),
        post: vi.fn().mockResolvedValue({ data: { id: 1 } }),
      })
    }
  };
});

describe('API Client', () => {
  it('is configured successfully', () => {
    expect(apiClient).toBeDefined();
  });
});
