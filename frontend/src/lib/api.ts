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

function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL as string | undefined;
  return configured?.trim() ? configured.replace(/\/$/, '') : '/api/v1';
}

export async function fetchApiHealth(): Promise<ApiHealthResponse> {
  const res = await fetch(`${getApiBaseUrl()}/health`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`API health check failed (${res.status})`);
  }
  return (await res.json()) as ApiHealthResponse;
}

export async function fetchDbHealth(): Promise<DbHealthResponse> {
  const res = await fetch(`${getApiBaseUrl()}/health/db`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`DB health check failed (${res.status})`);
  }
  return (await res.json()) as DbHealthResponse;
}
