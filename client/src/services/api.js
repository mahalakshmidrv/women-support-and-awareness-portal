const PRODUCTION_API_URL = 'https://women-support-and-awareness-portal.onrender.com/api';

function resolveApiBaseUrl() {
  const configured = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!configured) {
    return import.meta.env.PROD ? PRODUCTION_API_URL : '/api';
  }
  if (/^https?:\/\//i.test(configured) && !configured.endsWith('/api')) {
    return `${configured}/api`;
  }
  return configured;
}

const API_BASE_URL = resolveApiBaseUrl();
const TOKEN_STORAGE_KEY = 'samata_admin_token';

export class ApiError extends Error {
  constructor(message, { status = 500, isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isNetworkError = isNetworkError;
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request(path, options = {}) {
  const { skipAuth = false, headers: customHeaders = {}, ...fetchOptions } = options;
  const token = skipAuth ? null : getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...customHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Please verify the backend API URL and network connection.',
      { status: 0, isNetworkError: true }
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError(
      'Unexpected non-JSON response from API. Verify VITE_API_URL points to the deployed Express backend.',
      { status: response.status }
    );
  }

  const payload = await response.json();

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      setStoredToken(null);
    }
    const message = payload?.message || payload?.error || `Request failed (${response.status}).`;
    throw new ApiError(message, { status: response.status });
  }

  return payload;
}

export async function fetchResources({ category = '', search = '' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'All') {
    params.set('category', category);
  }
  if (search.trim()) {
    params.set('search', search.trim());
  }
  const query = params.toString() ? `?${params.toString()}` : '';

  const payload = await request(`/resources${query}`);
  const list = Array.isArray(payload?.data) ? payload.data : [];
  return { resources: list };
}

export async function fetchResourceById(id) {
  const payload = await request(`/resources/${encodeURIComponent(id)}`);
  return { resource: payload?.data || null };
}

export async function loginAdmin(credentials) {
  const payload = await request('/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(credentials),
  });

  if (!payload?.token) {
    throw new ApiError('Authentication response did not include an access token.', { status: 500 });
  }

  setStoredToken(payload.token);

  return {
    token: payload.token,
    admin: payload.admin,
  };
}

export async function verifyAdminSession() {
  const payload = await request('/auth/me');
  return payload?.admin || null;
}

export async function createResource(resourceInput) {
  const payload = await request('/resources', {
    method: 'POST',
    body: JSON.stringify(resourceInput),
  });
  return payload?.data;
}

export async function updateResource(id, resourceInput) {
  const payload = await request(`/resources/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(resourceInput),
  });
  return payload?.data;
}

export async function deleteResource(id) {
  const payload = await request(`/resources/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return payload?.data;
}
