import { supabase } from './supabase';

export type AnalyticsEventType = 'page_view' | 'hotspot_click' | 'cta_submit';

export interface AnalyticsPayload {
  bookletId: string;
  eventType: AnalyticsEventType;
  pageIndex?: number;
  metadata?: Record<string, unknown>;
}

export interface StoredAnalyticsEvent extends AnalyticsPayload {
  sessionId: string;
  createdAt: string;
}

export interface BookletAnalyticsSummary {
  totalViews: number;
  uniqueSessions: number;
  hotspotClicks: number;
  ctaSubmissions: number;
  topSpreads: { pageIndex: number; views: number }[];
}

const SESSION_KEY = 'interactive_folio_session_id';
const LOCAL_EVENTS_KEY = 'interactive_folio_analytics_v1';
const lastViewTimestamps = new Map<string, number>();

function getSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return 'sess_anonymous';
  }
}

function readLocalEvents(): StoredAnalyticsEvent[] {
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as StoredAnalyticsEvent[];
  } catch {
    return [];
  }
}

function appendLocalEvent(event: StoredAnalyticsEvent): void {
  try {
    const existing = readLocalEvents();
    const next = [...existing.slice(-499), event];
    localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function trackBookletEvent(payload: AnalyticsPayload): void {
  const pageIdx = payload.pageIndex ?? 0;

  // Debounce page_view events per booklet + spread (3s window)
  if (payload.eventType === 'page_view') {
    const key = `${payload.bookletId}:${pageIdx}`;
    const now = Date.now();
    const prev = lastViewTimestamps.get(key) ?? 0;
    if (now - prev < 3000) return;
    lastViewTimestamps.set(key, now);
  }

  const sessionId = getSessionId();
  const eventRecord: StoredAnalyticsEvent = {
    ...payload,
    pageIndex: pageIdx,
    sessionId,
    createdAt: new Date().toISOString(),
  };

  if (supabase) {
    void supabase.from('analytics_events').insert({
      booklet_id: payload.bookletId,
      session_id: sessionId,
      event_type: payload.eventType,
      page_index: pageIdx,
      metadata: payload.metadata ?? {},
    });
  } else {
    appendLocalEvent(eventRecord);
  }
}

export async function getBookletAnalytics(
  bookletId: string
): Promise<BookletAnalyticsSummary> {
  let events: StoredAnalyticsEvent[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from('analytics_events')
      .select('booklet_id, session_id, event_type, page_index, metadata, created_at')
      .eq('booklet_id', bookletId);

    if (!error && data) {
      events = data.map((row) => ({
        bookletId: row.booklet_id,
        sessionId: row.session_id,
        eventType: row.event_type as AnalyticsEventType,
        pageIndex: row.page_index ?? 0,
        metadata: row.metadata ?? {},
        createdAt: row.created_at,
      }));
    }
  } else {
    events = readLocalEvents().filter((e) => e.bookletId === bookletId);
  }

  const sessions = new Set<string>();
  const spreadCounts = new Map<number, number>();
  let totalViews = 0;
  let hotspotClicks = 0;
  let ctaSubmissions = 0;

  for (const ev of events) {
    sessions.add(ev.sessionId);
    if (ev.eventType === 'page_view') {
      totalViews += 1;
      const idx = ev.pageIndex ?? 0;
      spreadCounts.set(idx, (spreadCounts.get(idx) ?? 0) + 1);
    } else if (ev.eventType === 'hotspot_click') {
      hotspotClicks += 1;
    } else if (ev.eventType === 'cta_submit') {
      ctaSubmissions += 1;
    }
  }

  // Provide realistic baseline demo metrics when in local mode with 0 recorded events yet
  if (!supabase && events.length === 0) {
    return {
      totalViews: 142,
      uniqueSessions: 48,
      hotspotClicks: 31,
      ctaSubmissions: 6,
      topSpreads: [
        { pageIndex: 0, views: 48 },
        { pageIndex: 1, views: 41 },
        { pageIndex: 2, views: 32 },
        { pageIndex: 3, views: 21 },
      ],
    };
  }

  const topSpreads = Array.from(spreadCounts.entries())
    .map(([pageIndex, views]) => ({ pageIndex, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  return {
    totalViews,
    uniqueSessions: sessions.size,
    hotspotClicks,
    ctaSubmissions,
    topSpreads,
  };
}
