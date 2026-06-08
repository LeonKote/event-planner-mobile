const BASE_URL = 'https://cpbeventplanner.ru';

export const setTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

export const getAccessToken = () => localStorage.getItem('accessToken');
export const getRefreshToken = () => localStorage.getItem('refreshToken');
export const clearTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (response.status === 401 && token) {
    // Try to refresh token
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        const res = await fetch(`${BASE_URL}/api/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken })
        });
        
        if (res.ok) {
          const data = await res.json();
          setTokens(data.data.accessToken, data.data.refreshToken);
          // Retry original request
          headers['Authorization'] = `Bearer ${data.data.accessToken}`;
          return fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
        } else {
          clearTokens();
          window.location.reload(); 
        }
      } catch (e) {
        clearTokens();
      }
    } else {
      clearTokens();
    }
  }

  return response;
};
