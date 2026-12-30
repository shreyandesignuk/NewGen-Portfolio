import { useEffect, useRef } from 'react';
import { analytics } from './client';
import { createEngagementState, getLinkEvent, sampleEngagement } from './engagement';

export function useCaseStudyAnalytics(
  caseStudy: string | null, caseView: 'overview' | 'in_detail', consent: boolean, ready: boolean,
) {
  const session = useRef<{ key: string; state: ReturnType<typeof createEngagementState>; interacted: boolean } | null>(null);

  useEffect(() => {
    if (!consent || !caseStudy) {
      session.current = null;
      return;
    }
    if (!ready || !analytics.isEnabled()) return;
    const panel = document.getElementById('case-study-panel');
    if (!panel) return;

    const key = caseStudy + ':' + caseView;
    if (!session.current || session.current.key !== key) {
      session.current = { key, state: createEngagementState(), interacted: false };
    }
    const current = session.current;
    let lastTick = performance.now();
    let lastInput = lastTick;
    let frame = 0;

    const foreground = () => document.visibilityState === 'visible' && document.hasFocus();
    const markActivity = (event: Event) => {
      if (!event.isTrusted || !foreground()) return;
      lastInput = performance.now();
      current.interacted = true;
    };
    const resetClock = () => { lastTick = performance.now(); };
    const sample = (elapsedMs: number) => {
      if (!analytics.isEnabled()) return;
      const rect = panel.getBoundingClientRect();
      if (rect.height <= 0) return;
      const depth = (window.innerHeight - rect.top) / rect.height * 100;
      const events = sampleEngagement(current.state, {
        elapsedMs,
        foreground: foreground(),
        contentVisible: rect.top < window.innerHeight && rect.bottom > 0,
        recentlyActive: performance.now() - lastInput < 90000,
        interacted: current.interacted,
        depth,
      });
      for (const event of events) {
        analytics.track(event, {
          case_study: caseStudy,
          case_view: caseView,
          active_seconds: Math.floor(current.state.activeMs / 1000),
          scroll_depth: Math.floor(current.state.maxDepth),
        });
      }
    };
    const tick = () => {
      const now = performance.now();
      sample(now - lastTick);
      lastTick = now;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(() => {
        frame = 0;
        sample(0);
      });
    };
    // Wheel, keyboard, touch and pointer input help distinguish intentional interaction.
    const activityEvents = ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel'] as const;
    activityEvents.forEach(type => window.addEventListener(type, markActivity, { passive: true }));
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', resetClock);
    window.addEventListener('focus', resetClock);
    window.addEventListener('blur', resetClock);
    sample(0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(timer);
      window.cancelAnimationFrame(frame);
      activityEvents.forEach(type => window.removeEventListener(type, markActivity));
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', resetClock);
      window.removeEventListener('focus', resetClock);
      window.removeEventListener('blur', resetClock);
    };
  }, [caseStudy, caseView, consent, ready]);
}

// Delegation covers email/LinkedIn buttons and future CV links, including keyboard clicks.
export function useLinkAnalytics() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!event.isTrusted || event.button > 1 || !analytics.isEnabled()) return;
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!anchor) return;
      const result = getLinkEvent(anchor.href, anchor.dataset.analyticsEvent === 'cv_download', window.location.origin);
      if (result) analytics.track(result.event, result.parameters);
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);
}
