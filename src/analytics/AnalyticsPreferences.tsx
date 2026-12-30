import type { AnalyticsConsent } from './client';

type Props = {
  choice: AnalyticsConsent;
  onChoose: (choice: Exclude<AnalyticsConsent, null>) => void;
  previewOnly?: boolean;
};

export function AnalyticsPreferences({ choice, onChoose, previewOnly = false }: Props) {
  const enabled = choice === 'granted';
  return (
    <section className="footer-analytics-preferences" aria-label="Optional Google Analytics">
      <p id="footer-analytics-description">
        Optional Google Analytics uses cookies to measure page views, viewing time, scrolling and link clicks. Advertising features are disabled. You can change your choice at any time.{' '}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google privacy policy</a>.
      </p>
      <div className="footer-analytics-choice">
        <button type="button" aria-describedby="footer-analytics-description" onClick={() => onChoose(enabled ? 'denied' : 'granted')}>{enabled ? 'Disable analytics' : 'Enable analytics'}</button>
        <span role="status">{enabled ? 'On' : 'Off'}{previewOnly ? ' · Preview only (no data collected)' : ''}</span>
      </div>
    </section>
  );
}
