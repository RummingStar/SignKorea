import type { ReviewSyncPort, SyncEvent } from '../application/sync';

export type HttpFetch = (url: string, init?: RequestInit) => Promise<Response>;

function recordOf(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('invalid_api_response');
  return value as Record<string, unknown>;
}

export function createHttpReviewSyncPort(baseUrl: string, request: HttpFetch = fetch): ReviewSyncPort {
  const parsed = new URL(baseUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('invalid_api_url');
  const root = parsed.toString().replace(/\/+$/, '');

  async function post(path: string, body: unknown): Promise<Record<string, unknown>> {
    const response = await request(root + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    let data: Record<string, unknown>;
    try {
      data = recordOf(await response.json());
    } catch {
      throw new Error('invalid_api_response');
    }
    if (!response.ok) {
      const error = data.error && typeof data.error === 'object'
        ? (data.error as Record<string, unknown>).code : undefined;
      throw new Error(typeof error === 'string' ? error : `http_${response.status}`);
    }
    return data;
  }

  return {
    async upsertGuest(guest) {
      const data = await post('/v1/guests', guest);
      if (data.id !== guest.id) throw new Error('guest_id_mismatch');
    },
    async upsertSession(session) {
      const data = await post('/v1/sessions', session);
      if (data.id !== session.id) throw new Error('session_id_mismatch');
    },
    async pushEvents(events: readonly SyncEvent[]) {
      const data = await post('/v1/sync', { events });
      if (!Array.isArray(data.acknowledged) ||
        !data.acknowledged.every((id) => typeof id === 'string')) {
        throw new Error('invalid_acknowledgement');
      }
      return data.acknowledged as string[];
    },
  };
}
