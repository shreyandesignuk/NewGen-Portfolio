import type { AnalyticsConsent } from './client';

type Props = {
  choice: AnalyticsConsent;
  onChoose: (choice: Exclude<AnalyticsConsent, null>) => void;
  onClose: () => void;
  isHome: boolean;
  previewOnly?: boolean;
};

export function AnalyticsPreferences({ choice, onChoose, onClose, isHome, previewOnly = false }: Props) {
  return (
    <aside className={`analytics-preferences${isHome ? ' analytics-preferences-home' : ''}`} aria-labelledby="analytics-preferences-title">
      <h2 id="analytics-preferences-title">Optional analytics</h2>
      {previewOnly && <p><strong>Preview only.</strong> Google Analytics is disabled here. Choices are reset when you refresh.</p>}
      <p>I use Google Analytics to understand how visitors explore my work, including page views, viewing time, scroll depth and link clicks. Google may set analytics cookies if you accept. Advertising features are disabled.</p>
      <p>You can change your choice at any time in the footer. <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google’s privacy policy</a>.</p>
      <div className="analytics-preferences-actions">
        <button type="button" onClick={() => onChoose('denied')}>Reject analytics</button>
        <button type="button" onClick={() => onChoose('granted')}>Accept analytics</button>
      </div>
      {choice !== null && <button className="analytics-preferences-close" type="button" onClick={onClose}>Keep current choice</button>}
    </aside>
  );
}
