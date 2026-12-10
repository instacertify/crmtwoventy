type TwentyResponse = {
  data?: Record<string, unknown>;
  error?: string;
  messages?: string[];
};

export async function twentyRest(path: string, init?: RequestInit): Promise<TwentyResponse> {
  const base = process.env.TWENTY_API_URL;
  const token = process.env.TWENTY_APP_ACCESS_TOKEN;
  if (!base || !token) {
    throw new Error('Twenty did not provide an API URL and app token.');
  }

  const response = await fetch(`${base}/rest${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
  const text = await response.text();
  const body = text ? (JSON.parse(text) as TwentyResponse) : {};
  if (!response.ok) {
    const detail = body.messages?.join(' ') || body.error || text || response.statusText;
    throw new Error(detail);
  }
  return body;
}

export function records<T>(body: TwentyResponse, key: string): T[] {
  const data = body.data?.[key];
  return Array.isArray(data) ? (data as T[]) : [];
}
