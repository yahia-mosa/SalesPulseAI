// Safely access environment variables with fallback
const getApiUrl = () => {
  try {
    const env = (import.meta as any).env;
    // Default to relative path '/api' to use Vite Proxy or Nginx configuration
    return env?.VITE_API_URL || '/api';
  } catch {
    return '/api';
  }
};

const API_URL = getApiUrl();

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('salespulse_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  try {
    // Ensure endpoint starts with / if API_URL doesn't end with one, but simplified:
    // API_URL is '/api', endpoint is '/auth/login'. Result: '/api/auth/login'
    // If endpoint comes in as '/auth/login', and API_URL is '/api', we concat.
    // If API_URL contains http, it works too.
    
    // Simple normalization to avoid double slashes if necessary, 
    // but usually endpoints in app start with /
    const url = `${API_URL}${endpoint}`;

    const response = await fetch(url, config);
    
    if (response.status === 401) {
      // Handle unauthorized access (logout user)
      localStorage.removeItem('salespulse_token');
      localStorage.removeItem('salespulse_user');
      window.location.href = '#/login';
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API Error: ${response.statusText}`);
    }

    // Return null for 204 No Content
    if (response.status === 204) {
      return null as T;
    }

    return response.json();
  } catch (error) {
    console.error('API Request Failed:', error);
    throw error;
  }
}

export const api = {
  get: <T>(endpoint: string) => request<T>(endpoint, { method: 'GET' }),
  post: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(endpoint: string, body: any) => request<T>(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(endpoint: string) => request<T>(endpoint, { method: 'DELETE' }),
};