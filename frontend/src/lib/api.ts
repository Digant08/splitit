export interface ApiHealthResponse {
  status: string;
  service: string;
  version: string;
  environment: string;
  supabase_configured: boolean;
}

export interface DbHealthResponse {
  status: string;
  database: string;
  dialect: string;
}

export interface ProfileDto {
  id: string;
  email: string;
  full_name: string;
  upi_id: string | null;
  avatar_url: string | null;
  email_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface DataExportDto {
  exported_at: string;
  currency: string;
  profile: ProfileDto;
  summary: {
    groups_count: number;
    expenses_created_count: number;
    settlements_count: number;
  };
  memberships: Array<Record<string, unknown>>;
  expenses: Array<Record<string, unknown>>;
  settlements: Array<Record<string, unknown>>;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: unknown;

  constructor(status: number, code: string, message: string, details: unknown = null) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return configured?.trim() ? configured.replace(/\/$/, '') : '/api/v1';
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers,
  });

  if (!res.ok) {
    let code = `http_${res.status}`;
    let message = `Request failed (${res.status})`;
    let details: unknown = null;
    try {
      const payload = (await res.json()) as {
        code?: string;
        message?: string;
        details?: unknown;
      };
      if (payload.code) code = payload.code;
      if (payload.message) message = payload.message;
      details = payload.details ?? null;
    } catch {
      // Ignore non-JSON error body
    }
    throw new ApiClientError(res.status, code, message, details);
  }

  return (await res.json()) as T;
}

function authHeaders(accessToken: string): HeadersInit {
  return { Authorization: `Bearer ${accessToken}` };
}

export function fetchApiHealth(): Promise<ApiHealthResponse> {
  return requestJson<ApiHealthResponse>('/health');
}

export function fetchDbHealth(): Promise<DbHealthResponse> {
  return requestJson<DbHealthResponse>('/health/db');
}

export function fetchMyProfile(accessToken: string): Promise<ProfileDto> {
  return requestJson<ProfileDto>('/me', {
    headers: authHeaders(accessToken),
  });
}

export function updateMyProfile(
  accessToken: string,
  payload: { full_name?: string; upi_id?: string | null; avatar_url?: string | null }
): Promise<ProfileDto> {
  return requestJson<ProfileDto>('/me', {
    method: 'PATCH',
    headers: authHeaders(accessToken),
    body: JSON.stringify(payload),
  });
}

export function uploadMyAvatar(accessToken: string, file: File): Promise<ProfileDto> {
  const form = new FormData();
  form.append('file', file);
  return requestJson<ProfileDto>('/me/avatar', {
    method: 'POST',
    headers: authHeaders(accessToken),
    body: form,
  });
}

export function exportMyData(accessToken: string): Promise<DataExportDto> {
  return requestJson<DataExportDto>('/me/export', {
    headers: authHeaders(accessToken),
  });
}

export function deleteMyAccount(
  accessToken: string
): Promise<{ deleted: boolean; anonymized_ledger_history: boolean }> {
  return requestJson<{ deleted: boolean; anonymized_ledger_history: boolean }>('/me', {
    method: 'DELETE',
    headers: authHeaders(accessToken),
  });
}
