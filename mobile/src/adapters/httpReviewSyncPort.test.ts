import { describe, expect, it } from 'vitest';
import { createHttpReviewSyncPort, type HttpFetch } from './httpReviewSyncPort';

describe('HTTP review sync adapter', () => {
  it('uses the local Worker contract without leaking HTTP into the use case', async () => {
    const paths: string[] = [];
    const request: HttpFetch = async (url, init) => {
      paths.push(new URL(url).pathname);
      const body = JSON.parse(String(init?.body));
      if (url.endsWith('/v1/sync')) return new Response(JSON.stringify({ acknowledged: body.events.map((event: { id: string }) => event.id) }), { status: 200 });
      return new Response(JSON.stringify({ id: body.id }), { status: 200 });
    };
    const port = createHttpReviewSyncPort('http://127.0.0.1:8787', request);
    await port.upsertGuest({ id: 'guest-1', locale: 'en', journey: 'before' });
    await port.upsertSession({ id: 'session-1', guestId: 'guest-1', category: 'food', targetCount: 5 });
    expect(await port.pushEvents([{
      id: 'choice-1', kind: 'choice', guestId: 'guest-1', sessionId: 'session-1',
      cardId: 'food-0', cardVersion: 1, choice: 'know', at: 1000,
    }])).toEqual(['choice-1']);
    expect(paths).toEqual(['/v1/guests', '/v1/sessions', '/v1/sync']);
  });

  it('surfaces a Worker error code for a conflict', async () => {
    const request: HttpFetch = async () => new Response(JSON.stringify({ error: { code: 'conflicting_event_id' } }), { status: 409 });
    const port = createHttpReviewSyncPort('http://127.0.0.1:8787', request);
    await expect(port.pushEvents([])).rejects.toThrow('conflicting_event_id');
  });
});
