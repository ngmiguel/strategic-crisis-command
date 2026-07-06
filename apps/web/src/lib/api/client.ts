import type { ApiResponse, AuthTokens } from '@/types/api';

const DEFAULT_API_BASE_URL = 'http://localhost:3001/api/v1';
const TOKEN_STORAGE_KEY = 'scop_tokens';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE_URL;

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
type PrimitiveQueryValue = string | number | boolean | null | undefined;
type QueryParamValue = PrimitiveQueryValue | PrimitiveQueryValue[];

export type QueryParams = Record<string, QueryParamValue>;
export type ResourceId = string;

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export type ListQuery<TFilters extends Record<string, PrimitiveQueryValue> = Record<string, PrimitiveQueryValue>> =
  PaginationQuery & TFilters;

interface TokenPayload {
  accessToken: string;
  refreshToken: string;
}

interface RequestOptions extends Omit<RequestInit, 'body' | 'headers' | 'method'> {
  auth?: boolean;
  body?: unknown;
  headers?: HeadersInit;
  method?: HttpMethod;
  query?: QueryParams;
  retryOnUnauthorized?: boolean;
}

interface ApiErrorDetails {
  code?: string;
  message?: string;
}

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly details?: unknown;
  readonly timestamp?: string;

  constructor(message: string, status: number, options?: { code?: string; details?: unknown; timestamp?: string }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = options?.code;
    this.details = options?.details;
    this.timestamp = options?.timestamp;
  }
}

function parseQueryValue(value: PrimitiveQueryValue): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  return String(value);
}

function buildUrl(path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (!query) {
    return url.toString();
  }

  Object.entries(query).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const parsed = parseQueryValue(item);
        if (parsed !== null) {
          url.searchParams.append(key, parsed);
        }
      });
      return;
    }

    const parsed = parseQueryValue(value);
    if (parsed !== null) {
      url.searchParams.append(key, parsed);
    }
  });

  return url.toString();
}

async function readResponseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function getErrorMessage(body: unknown, fallback: string): string {
  if (typeof body === 'string' && body.trim().length > 0) {
    return body;
  }

  if (typeof body === 'object' && body !== null && 'message' in body) {
    const details = body as ApiErrorDetails;
    if (details.message) {
      return details.message;
    }
  }

  return fallback;
}

export function getAuthTokens(): AuthTokens | null {
  if (!isBrowser()) {
    return null;
  }

  const raw = window.localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    return null;
  }
}

export function setAuthTokens(tokens: AuthTokens): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokens));
}

export function clearAuthTokens(): void {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

class ApiClient {
  private refreshPromise: Promise<AuthTokens | null> | null = null;

  private getRefreshToken(): string | null {
    const tokens = getAuthTokens();
    return tokens?.refreshToken ?? null;
  }

  private getAccessToken(): string | null {
    const tokens = getAuthTokens();
    return tokens?.accessToken ?? null;
  }

  private async refreshSession(refreshToken: string): Promise<AuthTokens | null> {
    const response = await fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    const body = await readResponseBody(response);

    if (!response.ok) {
      clearAuthTokens();
      return null;
    }

    if (!body || typeof body !== 'object' || !('success' in body) || !('data' in body)) {
      clearAuthTokens();
      return null;
    }

    const apiResponse = body as ApiResponse<AuthTokens>;
    if (!apiResponse.success || !apiResponse.data?.accessToken || !apiResponse.data?.refreshToken) {
      clearAuthTokens();
      return null;
    }

    setAuthTokens(apiResponse.data);
    return apiResponse.data;
  }

  private async ensureFreshTokens(): Promise<AuthTokens | null> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      clearAuthTokens();
      return null;
    }

    this.refreshPromise = this.refreshSession(refreshToken).finally(() => {
      this.refreshPromise = null;
    });

    return this.refreshPromise;
  }

  private buildHeaders(options: RequestOptions): Headers {
    const headers = new Headers(options.headers);
    const shouldAuth = options.auth ?? true;

    if (!headers.has('Accept')) {
      headers.set('Accept', 'application/json');
    }

    const hasSerializableBody =
      options.body !== undefined &&
      options.body !== null &&
      typeof options.body === 'object' &&
      !(options.body instanceof FormData) &&
      !(options.body instanceof URLSearchParams);

    if (hasSerializableBody && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    if (shouldAuth) {
      const token = this.getAccessToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    return headers;
  }

  private serializeBody(body: unknown): BodyInit | undefined {
    if (body === undefined || body === null) {
      return undefined;
    }

    if (typeof body === 'string' || body instanceof FormData || body instanceof URLSearchParams || body instanceof Blob) {
      return body;
    }

    return JSON.stringify(body);
  }

  async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const retryOnUnauthorized = options.retryOnUnauthorized ?? true;
    const method = options.method ?? 'GET';
    const url = buildUrl(path, options.query);

    const response = await fetch(url, {
      ...options,
      method,
      headers: this.buildHeaders(options),
      body: this.serializeBody(options.body),
    });

    const responseBody = await readResponseBody(response);

    if (response.status === 401 && (options.auth ?? true) && retryOnUnauthorized && path !== '/auth/refresh') {
      const refreshedTokens = await this.ensureFreshTokens();
      if (refreshedTokens?.accessToken) {
        return this.request<T>(path, { ...options, retryOnUnauthorized: false });
      }
      throw new ApiError('Unauthorized', 401, { details: responseBody });
    }

    if (!response.ok) {
      const message = getErrorMessage(responseBody, `${method} ${path} failed`);
      const code =
        typeof responseBody === 'object' && responseBody !== null && 'code' in responseBody
          ? String((responseBody as { code: unknown }).code)
          : undefined;
      const timestamp =
        typeof responseBody === 'object' && responseBody !== null && 'timestamp' in responseBody
          ? String((responseBody as { timestamp: unknown }).timestamp)
          : undefined;

      throw new ApiError(message, response.status, {
        code,
        details: responseBody,
        timestamp,
      });
    }

    if (!responseBody || typeof responseBody !== 'object' || !('success' in responseBody) || !('data' in responseBody)) {
      throw new ApiError('Invalid API response format', response.status, { details: responseBody });
    }

    const apiResponse = responseBody as ApiResponse<T>;
    if (!apiResponse.success) {
      throw new ApiError('Request failed', response.status, {
        details: responseBody,
        timestamp: apiResponse.timestamp,
      });
    }

    return apiResponse.data;
  }

  get<T>(path: string, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: 'GET' });
  }

  post<T>(path: string, body?: unknown, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: 'POST', body });
  }

  put<T>(path: string, body?: unknown, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: 'PUT', body });
  }

  patch<T>(path: string, body?: unknown, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: 'PATCH', body });
  }

  delete<T>(path: string, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<T> {
    return this.request<T>(path, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
