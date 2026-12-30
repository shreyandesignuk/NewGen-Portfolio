import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngagementState, sampleEngagement, getLinkEvent } from '../src/analytics/engagement.ts';
import { createAnalyticsClient, readAnalyticsConsent, rememberAnalyticsConsent } from '../src/analytics/client.ts';

const input = {
  elapsedMs: 1000, foreground: true, contentVisible: true,
  recentlyActive: true, interacted: false, depth: 0,
};
function run(state, count, sample = {}) {
  return Array.from({ length: count }, () => sampleEngagement(state, { ...input, ...sample })).flat();
}

test('active reading events are once per view and use elapsed foreground time', () => {
  const state = createEngagementState();
  assert.deepEqual(run(state, 29), ['case_study_open']);
  assert.deepEqual(run(state, 1), ['case_read_30s']);
  assert.deepEqual(run(state, 30), ['case_read_60s']);
  assert.deepEqual(run(state, 90), []);
  assert.equal(state.activeMs, 150000);
});

test('background tabs, idle and content outside viewport do not accumulate reading time', () => {
  const state = createEngagementState();
  assert.deepEqual(run(state, 60, { foreground: false, interacted: true, depth: 100 }), []);
  assert.deepEqual(run(state, 60, { recentlyActive: false }), ['case_study_open']);
  assert.deepEqual(run(state, 60, { contentVisible: false }), []);
  assert.equal(state.activeMs, 0);
  assert.equal(state.maxDepth, 0);
  assert.deepEqual(run(state, 1, { elapsedMs: 90000 }), []);
  assert.equal(state.activeMs, 1500);
});

test('scroll milestones require interaction and cannot repeatedly fire', () => {
  const state = createEngagementState();
  assert.deepEqual(run(state, 1, { elapsedMs: 0, depth: 100 }), ['case_study_open']);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 49 }), []);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 50 }), ['case_scroll_50']);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 90 }), ['case_scroll_90']);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 100 }), []);
});

test('combined engagement requires 60 seconds plus 50% depth; a new view resets', () => {
  const state = createEngagementState();
  assert.deepEqual(run(state, 60), ['case_study_open', 'case_read_30s', 'case_read_60s']);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 55 }), ['case_scroll_50', 'case_engaged']);
  assert.deepEqual(run(state, 1, { elapsedMs: 0, interacted: true, depth: 55 }), []);
  assert.deepEqual(run(createEngagementState(), 1), ['case_study_open']);
});

test('contact and CV links are classified without sending contact details or filenames', () => {
  const origin = 'https://www.shreyanux.com';
  assert.deepEqual(getLinkEvent('mailto:example@example.com', false, origin), { event: 'contact_click', parameters: { method: 'email' } });
  assert.deepEqual(getLinkEvent('https://www.linkedin.com/in/example/', false, origin), { event: 'contact_click', parameters: { method: 'linkedin' } });
  assert.deepEqual(getLinkEvent('/assets/Shreyan_Akash_Das_CV.pdf', false, origin), { event: 'cv_download', parameters: {} });
  assert.deepEqual(getLinkEvent('/my-file', true, origin), { event: 'cv_download', parameters: {} });
  assert.equal(getLinkEvent('/assets/case-study.pdf', false, origin), null);
  assert.equal(getLinkEvent('https://example.com/cv.pdf', false, origin), null);
});

test('GA loads only after consent, deduplicates setup, and disables events on withdrawal', () => {
  const scripts = [];
  const cookies = [];
  globalThis.window = { location: { hostname: 'www.shreyanux.com' } };
  globalThis.document = {
    createElement: () => ({}),
    head: { appendChild: script => scripts.push(script) },
    set cookie(value) { cookies.push(value); },
  };
  try {
    const client = createAnalyticsClient('G-TEST000001');
    assert.equal(client.available, true);
    client.setConsent(false);
    client.track('case_study_open');
    assert.equal(scripts.length, 0);
    client.setConsent(true);
    client.setConsent(true);
    assert.equal(scripts.length, 1);
    assert.match(scripts[0].src, /G-TEST000001$/);
    const queue = () => window.dataLayer.map(item => Array.from(item));
    assert.equal(queue().filter(item => item[0] === 'config').length, 1);
    assert.equal(queue().find(item => item[0] === 'config')[2].allow_google_signals, false);
    client.track('case_study_open', { case_study: 'biopharma' });
    assert.deepEqual(queue().at(-1), ['event', 'case_study_open', { case_study: 'biopharma' }]);
    client.setConsent(false);
    assert.equal(window['ga-disable-G-TEST000001'], true);
    assert.equal(client.isEnabled(), false);
    assert.ok(cookies.some(cookie => cookie.includes('_ga_TEST000001=;')));
    const count = queue().length;
    client.track('case_read_30s');
    assert.equal(queue().length, count);
    client.setConsent(true);
    client.track('case_read_30s');
    assert.equal(scripts.length, 1);
    assert.equal(queue().at(-1)[1], 'case_read_30s');
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});

test('no analytics tag or collection without an environment measurement ID', () => {
  const client = createAnalyticsClient(undefined);
  assert.equal(client.available, false);
  client.setConsent(true);
  assert.equal(client.isEnabled(), false);
  client.track('case_study_open');
});

test('footer preference starts unset, saves opt-in and withdrawal, and fails closed for invalid storage', () => {
  const choices = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: key => choices.get(key) ?? null,
    setItem: (key, value) => choices.set(key, value),
  }});
  try {
    assert.equal(readAnalyticsConsent(), null);
    rememberAnalyticsConsent('granted');
    assert.equal(readAnalyticsConsent(), 'granted');
    rememberAnalyticsConsent('denied');
    assert.equal(readAnalyticsConsent(), 'denied');
    choices.set('portfolio-analytics-consent', 'invalid');
    assert.equal(readAnalyticsConsent(), null);
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('blocked storage'); } });
    assert.equal(readAnalyticsConsent(), null);
    assert.doesNotThrow(() => rememberAnalyticsConsent('denied'));
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
