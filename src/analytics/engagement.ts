// Engagement signals are estimates, not evidence of identity or comprehension.
export type EngagementEvent = 'case_study_open' | 'case_read_30s' | 'case_read_60s' |
  'case_scroll_50' | 'case_scroll_90' | 'case_engaged';

export function createEngagementState() {
  return { activeMs: 0, maxDepth: 0, sent: new Set<EngagementEvent>() };
}

type Sample = {
  elapsedMs: number;
  foreground: boolean;
  contentVisible: boolean;
  recentlyActive: boolean;
  interacted: boolean;
  depth: number;
};

export function sampleEngagement(state: ReturnType<typeof createEngagementState>, sample: Sample) {
  const events: EngagementEvent[] = [];
  function once(event: EngagementEvent) {
    if (!state.sent.has(event)) {
      state.sent.add(event);
      events.push(event);
    }
  }

  if (!sample.foreground) return events;
  once('case_study_open');

  if (sample.contentVisible && sample.recentlyActive) {
    state.activeMs += Math.max(0, Math.min(sample.elapsedMs, 1500));
  }
  // Do not count automatic layout changes or restored scroll positions as interaction alone.
  if (sample.interacted) {
    state.maxDepth = Math.max(state.maxDepth, Math.min(100, Math.max(0, sample.depth)));
  }

  if (state.activeMs >= 30000) once('case_read_30s');
  if (state.activeMs >= 60000) once('case_read_60s');
  if (state.maxDepth >= 50) once('case_scroll_50');
  if (state.maxDepth >= 90) once('case_scroll_90');
  if (state.activeMs >= 60000 && state.maxDepth >= 50) once('case_engaged');
  return events;
}

export function getLinkEvent(href: string, flaggedCv: boolean, origin: string): { event: 'cv_download' | 'contact_click'; parameters: Record<string, string> } | null {
  if (flaggedCv) return { event: 'cv_download' as const, parameters: {} };
  if (/^mailto:/i.test(href)) return { event: 'contact_click' as const, parameters: { method: 'email' } };
  try {
    const url = new URL(href, origin);
    if ((url.hostname === 'linkedin.com' || url.hostname === 'www.linkedin.com') && url.pathname.startsWith('/in/')) {
      return { event: 'contact_click' as const, parameters: { method: 'linkedin' } };
    }
    // A future same-origin CV/resume PDF is tracked without collecting its filename.
    const file = decodeURIComponent(url.pathname.split('/').pop() || '');
    if (url.origin === origin && /(?:^|[ _.-])(?:cv|resume|résumé)(?:[ _.-]|$)/i.test(file) && /\.pdf$/i.test(file)) {
      return { event: 'cv_download' as const, parameters: {} };
    }
  } catch { /* Invalid or inaccessible URL. */ }
  return null;
}
