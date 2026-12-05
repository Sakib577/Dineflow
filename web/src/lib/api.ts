export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const STORAGE_KEY = 'dineflow_auth';

export interface StoredAuth {
  accessToken: string;
  refreshToken: string;
}

export class ApiError extends Error {
  statusCode: number;
  errorCode?: string;

  constructor(message: string, statusCode: number, errorCode?: string) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
  }
}

export function getStoredTokens(): StoredAuth | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.accessToken) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveStoredTokens(tokens: StoredAuth) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

export function clearStoredTokens() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const tokens = getStoredTokens();
  if (!tokens?.refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: tokens.refreshToken }),
    });
    if (!res.ok) {
      clearStoredTokens();
      return null;
    }
    const json = await res.json();
    const newAccessToken: string | undefined = json?.data?.accessToken;
    if (!newAccessToken) return null;
    saveStoredTokens({
      accessToken: newAccessToken,
      refreshToken: tokens.refreshToken,
    });
    return newAccessToken;
  } catch {
    return null;
  }
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: Record<string, any>;
}

export async function apiRequestWithMeta<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
  isRetry = false,
): Promise<ApiEnvelope<T>> {
  const { auth = true, headers, ...rest } = options;
  const tokens = auth ? getStoredTokens() : null;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (auth && tokens?.accessToken) {
    requestHeaders['Authorization'] = `Bearer ${tokens.accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
  });

  if (response.status === 401 && auth && !isRetry) {
    const renewed = await tryRefreshAccessToken();
    if (renewed) {
      return apiRequestWithMeta<T>(path, options, true);
    }
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status})`,
      payload?.statusCode || response.status,
      payload?.errorCode,
    );
  }

  return {
    data: payload?.data as T,
    meta: payload?.meta,
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const res = await apiRequestWithMeta<T>(path, options);
  return res.data;
}
