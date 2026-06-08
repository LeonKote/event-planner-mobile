import { apiFetch, setTokens, clearTokens } from './api';

export const authService = {
  async register(email: string, password: string) {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || 'Registration failed');
    }
    
    if (data.data?.accessToken) {
      setTokens(data.data.accessToken, data.data.refreshToken);
    }
    return data;
  },

  async login(email: string, password: string) {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    const data = await res.json();
    if (!res.ok || data.error) {
      throw new Error(data.error || 'Login failed');
    }

    if (data.data?.accessToken) {
      setTokens(data.data.accessToken, data.data.refreshToken);
    }
    return data;
  },

  logout() {
    clearTokens();
  }
};
