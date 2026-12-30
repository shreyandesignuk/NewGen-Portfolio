/// <reference types="vite/client" />

type EventName = 'case_study_open' | 'case_read_30s' | 'case_read_60s' |
  'case_scroll_50' | 'case_scroll_90' | 'case_engaged' | 'cv_download' | 'contact_click';
type EventParameters = Record<string, string | number>;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

export type AnalyticsConsent = 'granted' | 'denied' | null;
const CONSENT_KEY = 'portfolio-analytics-consent';
const deniedConsent = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
};

export function readAnalyticsConsent(): AnalyticsConsent {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch { return null; }
}

export function rememberAnalyticsConsent(choice: Exclude<AnalyticsConsent, null>) {
  try { localStorage.setItem(CONSENT_KEY, choice); } catch { /* Choice still applies to this page. */ }
}

function clearAnalyticsCookies(id: string) {
  // The default GA cookies use the root path and automatic cookie domain.
  const names = ['_ga', '_ga_' + id.slice(2)];
  const host = window.location.hostname;
  const domains = ['', host, ...(host === 'shreyanux.com' || host.endsWith('.shreyanux.com') ? ['shreyanux.com'] : [])];
  for (const name of names) {
    for (const domain of new Set(domains)) {
      document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
    }
  }
}

export function createAnalyticsClient(id: string | undefined, debug = false) {
  const measurementId = id?.trim() || '';
  const available = /^G-[A-Z0-9]+$/.test(measurementId);
  let initialized = false;
  let allowed = false;

  function setConsent(granted: boolean) {
    if (!available || typeof window === 'undefined') return;
    const browser = window as AnalyticsWindow;
    const previouslyAllowed = allowed;
    allowed = granted;
    // This switch also stops automatic GA measurement after consent is withdrawn.
    Object.assign(browser, { ['ga-disable-' + measurementId]: !granted });

    if (!granted) {
      if (initialized && previouslyAllowed) {
        browser.gtag?.('consent', 'update', deniedConsent);
        clearAnalyticsCookies(measurementId);
      }
      return;
    }

    if (initialized) {
      if (!previouslyAllowed) {
        browser.gtag?.('consent', 'update', { analytics_storage: 'granted' });
      }
      return;
    }

    browser.dataLayer ||= [];
    browser.gtag ||= function () { browser.dataLayer!.push(arguments); };
    browser.gtag('consent', 'default', deniedConsent);
    browser.gtag('consent', 'update', { analytics_storage: 'granted' });
    browser.gtag('js', new Date());
    browser.gtag('config', measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ...(debug ? { debug_mode: true } : {}),
    });
    initialized = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
    document.head.appendChild(script);
  }

  function track(event: EventName, parameters: EventParameters = {}) {
    if (!allowed || !initialized) return;
    (window as AnalyticsWindow).gtag?.('event', event, parameters);
  }

  return { available, setConsent, track, isEnabled: () => allowed && initialized };
}

export const analytics = createAnalyticsClient(import.meta.env?.VITE_GA_MEASUREMENT_ID, Boolean(import.meta.env?.DEV));
