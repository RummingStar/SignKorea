import { demoCardIds, demoDecks } from './demo-catalog';
import { isLocalDemoRequest, normalizeClientId, normalizeReviewBatch, type ReviewEventInput } from './validation';

type RuntimeEnv = Env & { APP_MODE?: string };

function response(data: unknown, status = 200, origin?: string): Response {
  const headers = new Headers({ 'content-type': 'application/json; charset=utf-8' });
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    headers.set('access-control-allow-origin', origin);
    headers.set('access-control-allow-methods', 'GET, POST, OPTIONS');
    headers.set('access-control-allow-headers', 'content-type');
    headers.set('vary', 'Origin');
  }
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}

function failure(code: string, status: number, origin?: string): Response {
  return response({ error: { code } }, status, origin);
}

async function bodyOf(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const value: unknown = await request.json();
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

async function guestExists(db: D1Database, guestId: string): Promise<boolean> {
  const row = await db.prepare('SELECT id FROM guests WHERE id = ?').bind(guestId).first();
  return Boolean(row);
}

async function handle(request: Request, env: RuntimeEnv): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const origin = request.headers.get('origin') ?? undefined;
  if (request.method === 'OPTIONS') return response({}, 204, origin);
  if (path === '/health') return response({ status: 'ok', mode: env.APP_MODE ?? 'unset' }, 200, origin);
  if (!isLocalDemoRequest(env.APP_MODE, url.hostname)) {
    return failure('production_auth_not_configured', 503, origin);
  }

  if (path === '/v1/decks' && request.method === 'GET') {
    return response({ data: demoDecks.map((deck) => ({
      id: deck.id, title: deck.title, cardCount: deck.cards.length, demo: true,
    })) }, 200, origin);
  }

  if (path === '/v1/cards' && request.method === 'GET') {
    const category = url.searchParams.get('category');
    const decks = category ? demoDecks.filter((deck) => deck.id === category) : demoDecks;
    return response({ data: decks.flatMap((deck) => deck.cards), demo: true }, 200, origin);
  }

  if (path === '/v1/guests' && request.method === 'POST') {
    const body = await bodyOf(request);
    if (!body || (body.locale !== 'en' && body.locale !== 'ko') ||
      typeof body.journey !== 'string' || body.journey.length > 40) {
      return failure('invalid_guest', 400, origin);
    }
    let clientId: string | undefined;
    try {
      clientId = normalizeClientId(body.id);
    } catch {
      return failure('invalid_client_id', 400, origin);
    }
    const id = clientId ?? crypto.randomUUID();
    const inserted = await env.DB.prepare(
      'INSERT OR IGNORE INTO guests (id, locale, journey, created_at) VALUES (?, ?, ?, ?)',
    ).bind(id, body.locale, body.journey, Date.now()).run();
    const stored = await env.DB.prepare(
      'SELECT locale, journey FROM guests WHERE id = ?',
    ).bind(id).first<{ locale: string; journey: string }>();
    if (!stored) return failure('guest_not_found', 500, origin);
    if (stored.locale !== body.locale || stored.journey !== body.journey) {
      await env.DB.prepare('UPDATE guests SET locale = ?, journey = ? WHERE id = ?')
        .bind(body.locale, body.journey, id).run();
    }
    return response({ id, locale: body.locale, journey: body.journey }, inserted.meta.changes > 0 ? 201 : 200, origin);
  }

  if (path === '/v1/sessions' && request.method === 'POST') {
    const body = await bodyOf(request);
    if (!body || typeof body.guestId !== 'string' || typeof body.category !== 'string' ||
      body.targetCount !== 5) {
      return failure('invalid_session', 400, origin);
    }
    const deck = demoDecks.find((item) => item.id === body.category);
    if (!deck) return failure('unknown_category', 404, origin);
    if (body.targetCount > deck.cards.length) return failure('not_enough_demo_cards', 422, origin);
    if (!await guestExists(env.DB, body.guestId)) return failure('guest_not_found', 404, origin);
    let clientId: string | undefined;
    try {
      clientId = normalizeClientId(body.id);
    } catch {
      return failure('invalid_client_id', 400, origin);
    }
    const id = clientId ?? crypto.randomUUID();
    const inserted = await env.DB.prepare(
      'INSERT OR IGNORE INTO sessions (id, guest_id, category, target_count, created_at) VALUES (?, ?, ?, ?, ?)',
    ).bind(id, body.guestId, body.category, body.targetCount, Date.now()).run();
    const stored = await env.DB.prepare(
      'SELECT guest_id, category, target_count FROM sessions WHERE id = ?',
    ).bind(id).first<{ guest_id: string; category: string; target_count: number }>();
    if (!stored || stored.guest_id !== body.guestId || stored.category !== body.category ||
      stored.target_count !== body.targetCount) {
      return failure('conflicting_session_id', 409, origin);
    }
    return response({ id, cardIds: deck.cards.slice(0, body.targetCount).map((card) => card.id) },
      inserted.meta.changes > 0 ? 201 : 200, origin);
  }

  const sessionMatch = /^\/v1\/sessions\/([^/]+)$/.exec(path);
  if (sessionMatch && request.method === 'GET') {
    const row = await env.DB.prepare(
      'SELECT id, guest_id, category, target_count, created_at FROM sessions WHERE id = ?',
    ).bind(sessionMatch[1]).first();
    return row ? response({ data: row }, 200, origin) : failure('session_not_found', 404, origin);
  }

  if ((path === '/v1/sync' || path === '/v1/review-events') && request.method === 'POST') {
    const body = await bodyOf(request);
    let events;
    try {
      events = normalizeReviewBatch(body?.events ?? (path === '/v1/review-events' ? [body] : null));
    } catch (error) {
      return failure(error instanceof Error ? error.message : 'invalid_review_batch', 400, origin);
    }
    if (events.length === 0) return response({ acknowledged: [], inserted: 0 }, 200, origin);
    const guestId = events[0].guestId;
    if (!events.every((event) => event.guestId === guestId && demoCardIds.has(event.cardId))) {
      return failure('invalid_guest_or_card', 400, origin);
    }
    if (!await guestExists(env.DB, guestId)) return failure('guest_not_found', 404, origin);
    for (const event of events) {
      const row = await env.DB.prepare(
        'SELECT guest_id, category FROM sessions WHERE id = ?',
      ).bind(event.sessionId).first<{ guest_id: string; category: string }>();
      if (!row || row.guest_id !== event.guestId || !event.cardId.startsWith(row.category + '-')) {
        return failure('session_card_mismatch', 400, origin);
      }
    }
    const choices = events.filter((event): event is Extract<ReviewEventInput, { kind: 'choice' }> => event.kind === 'choice');
    const undos = events.filter((event): event is Extract<ReviewEventInput, { kind: 'undo' }> => event.kind === 'undo');
    for (const event of events) {
      const storedChoice = await env.DB.prepare(
        'SELECT guest_id, session_id, card_id, card_version, choice, occurred_at FROM review_events WHERE id = ?',
      ).bind(event.id).first<{
        guest_id: string; session_id: string; card_id: string;
        card_version: number; choice: string; occurred_at: number;
      }>();
      const storedUndo = await env.DB.prepare(
        'SELECT guest_id, session_id, card_id, card_version, target_event_id, occurred_at FROM review_undos WHERE id = ?',
      ).bind(event.id).first<{
        guest_id: string; session_id: string; card_id: string;
        card_version: number; target_event_id: string; occurred_at: number;
      }>();
      if ((storedChoice && (event.kind !== 'choice' || storedChoice.guest_id !== event.guestId ||
        storedChoice.session_id !== event.sessionId || storedChoice.card_id !== event.cardId ||
        storedChoice.card_version !== event.cardVersion || storedChoice.choice !== event.choice ||
        storedChoice.occurred_at !== event.at)) ||
        (storedUndo && (event.kind !== 'undo' || storedUndo.guest_id !== event.guestId ||
          storedUndo.session_id !== event.sessionId || storedUndo.card_id !== event.cardId ||
          storedUndo.card_version !== event.cardVersion || storedUndo.target_event_id !== event.targetEventId ||
          storedUndo.occurred_at !== event.at)) || (storedChoice && storedUndo)) {
        return failure('conflicting_event_id', 409, origin);
      }
    }
    const undoTargets = new Set<string>();
    for (const event of undos) {
      if (undoTargets.has(event.targetEventId)) return failure('target_already_undone', 409, origin);
      undoTargets.add(event.targetEventId);
      const sameBatch = choices.find((choice) => choice.id === event.targetEventId);
      const storedTarget = sameBatch ? null : await env.DB.prepare(
        'SELECT guest_id, session_id, card_id, card_version, occurred_at FROM review_events WHERE id = ?',
      ).bind(event.targetEventId).first<{
        guest_id: string; session_id: string; card_id: string;
        card_version: number; occurred_at: number;
      }>();
      const target = sameBatch ? {
        guest_id: sameBatch.guestId, session_id: sameBatch.sessionId,
        card_id: sameBatch.cardId, card_version: sameBatch.cardVersion,
        occurred_at: sameBatch.at,
      } : storedTarget;
      if (!target || target.guest_id !== event.guestId || target.session_id !== event.sessionId ||
        target.card_id !== event.cardId || target.card_version !== event.cardVersion) {
        return failure('invalid_undo_target', 400, origin);
      }
      if (event.at < target.occurred_at || event.at - target.occurred_at > 5000) {
        return failure('undo_window_expired', 400, origin);
      }
      const priorUndo = await env.DB.prepare(
        'SELECT id FROM review_undos WHERE target_event_id = ?',
      ).bind(event.targetEventId).first<{ id: string }>();
      if (priorUndo && priorUndo.id !== event.id) return failure('target_already_undone', 409, origin);
    }
    const statements = [
      ...choices.map((event) => env.DB.prepare(
        'INSERT OR IGNORE INTO review_events (id, guest_id, session_id, card_id, card_version, choice, occurred_at, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ).bind(event.id, event.guestId, event.sessionId, event.cardId, event.cardVersion,
        event.choice, event.at, Date.now())),
      ...undos.map((event) => env.DB.prepare(
        'INSERT OR IGNORE INTO review_undos (id, guest_id, session_id, card_id, card_version, target_event_id, occurred_at, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ).bind(event.id, event.guestId, event.sessionId, event.cardId, event.cardVersion,
        event.targetEventId, event.at, Date.now())),
    ];
    const outcomes = await env.DB.batch(statements);
    const inserted = outcomes.filter((item) => item.meta.changes > 0).length;
    return response({ acknowledged: events.map((event) => event.id), inserted }, 200, origin);
  }

  if (path === '/v1/progress' && request.method === 'GET') {
    const guestId = url.searchParams.get('guestId');
    if (!guestId) return failure('guest_id_required', 400, origin);
    if (!await guestExists(env.DB, guestId)) return failure('guest_not_found', 404, origin);
    const result = await env.DB.prepare(
      'SELECT e.card_id, COUNT(*) AS attempts, MAX(e.occurred_at) AS last_at FROM review_events e WHERE e.guest_id = ? AND NOT EXISTS (SELECT 1 FROM review_undos u WHERE u.target_event_id = e.id) GROUP BY e.card_id',
    ).bind(guestId).all();
    return response({ data: result.results }, 200, origin);
  }

  if (path === '/v1/content-reports' && request.method === 'POST') {
    const body = await bodyOf(request);
    if (!body || typeof body.id !== 'string' || typeof body.guestId !== 'string' ||
      typeof body.cardId !== 'string' || !demoCardIds.has(body.cardId) ||
      typeof body.type !== 'string' || !['wrong', 'image', 'audio', 'other'].includes(body.type) ||
      typeof body.details !== 'string' || body.details.length > 300) {
      return failure('invalid_report', 400, origin);
    }
    if (!await guestExists(env.DB, body.guestId)) return failure('guest_not_found', 404, origin);
    await env.DB.prepare(
      'INSERT OR IGNORE INTO content_reports (id, guest_id, card_id, type, details, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).bind(body.id, body.guestId, body.cardId, body.type, body.details, Date.now()).run();
    return response({ id: body.id, queued: true }, 202, origin);
  }

  if (path.startsWith('/v1/auth') || path.startsWith('/v1/admin') ||
      path.startsWith('/v1/download-manifests') || path === '/v1/account') {
    return failure('not_implemented', 501, origin);
  }
  return failure('not_found', 404, origin);
}

export default {
  async fetch(request: Request, env: RuntimeEnv): Promise<Response> {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error('worker_request_failed', error instanceof Error ? error.message : String(error));
      return failure('internal_error', 500, request.headers.get('origin') ?? undefined);
    }
  },
};
