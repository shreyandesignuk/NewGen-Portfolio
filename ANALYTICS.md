# Portfolio engagement analytics

Vercel's existing Web Analytics is unchanged. Optional Google Analytics 4 (GA4) stays off by default. A compact, non-modal pop-up appears at the bottom of the page on the first visit; Accept and Reject have equal prominence. Either choice is saved locally and can be changed later from the footer. Advertising and Google Signals are disabled. The user-facing privacy information should be reviewed against the website's complete privacy policy (including data handling and retention) before production.

## Deploy
- Production has the public `VITE_GA_MEASUREMENT_ID` environment variable in Vercel. Keep it unset in preview unless using a separate test GA4 property; this prevents preview traffic entering production reports.
- For UI-only review, set `VITE_GA_PREVIEW_UI=true` on the review branch preview and leave the Measurement ID unset. The notice and footer controls appear without loading GA4, and the choice resets on refresh. A real test stream is required to verify event delivery.
- For local testing, copy `.env.example` to `.env.local` and use a separate test Measurement ID. No new packages required.
- Verify the production tag receives data in GA4 Realtime; DebugView can be used in development. Inspect network requests to confirm no Google analytics requests before consent and none after withdrawal.
- The CSP allows the documented GA4-without-ads domains; do not relax inline-script, iframe or object policies.

## Custom events

Case study events include `case_study` (biopharma, fintech, healthcare or fitness), `case_view` (overview or in_detail), `active_seconds`, and `scroll_depth`. Each threshold fires once per case-study view, resetting when changing project or switching overview/detail. Pauses do not create extra views.

| Event | Meaning |
| --- | --- |
| case_study_open | The consented visitor has a foreground case-study view. |
| case_read_30s | 30 seconds of sampled visible, focused foreground content time. |
| case_read_60s | 60 seconds of the same measure. |
| case_scroll_50 | Interaction plus reaching at least 50% of the case-study content panel. |
| case_scroll_90 | Interaction plus reaching at least 90% of the panel. |
| case_engaged | Both 60 seconds of active time and 50% scroll depth in the same view. |
| contact_click | Email or LinkedIn link clicked, with method parameter. |
| cv_download | Intent: same-origin CV/resume PDF link clicked, or anchor explicitly marked `data-analytics-event="cv_download"`. There is no CV link in the current site; the event is ready when one is added. |

Visible/focused time is capped per tick to avoid background timers producing inflated measurements. After 90 seconds without trusted input, the timer pauses until another input. Scroll depth only counts following an interaction. These are engagement proxies and do not prove identity, actual reading or successful contact/download.

## GA4 reporting
Create event-scoped custom dimensions named Case Study, Case View and Contact Method for `case_study`, `case_view` and `method`. Optionally create custom metrics for `active_seconds` and `scroll_depth`. Mark contact_click and cv_download as key events after receiving them. Do not sum GA4 enhanced-measurement PDF/outbound events with the corresponding custom events. Rates should use consented case-study views as the denominator, and cannot be compared directly with Vercel's totals.

## Checks
Run `npm run test:analytics` (Node 22.18+ or Node 24+). Test default-off, first-visit pop-up, accept/reject, saved choice, footer reopen and withdrawal, theme, viewport widths, history navigation, case tab switches, and foreground/background time with a test stream. A missing measurement ID leaves the GA tag disabled; controls are also hidden unless UI-only review is explicitly enabled.
