import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import './styles.css';
import seo from './seo.json';
import { analytics, readAnalyticsConsent, rememberAnalyticsConsent, type AnalyticsConsent } from './analytics/client';
import { useCaseStudyAnalytics, useLinkAnalytics } from './analytics/useCaseStudyAnalytics';
import { AnalyticsPreferences } from './analytics/AnalyticsPreferences';

const projects = [
  { image: 'gilead.webp', title: 'Making complex science accessible and trustworthy', description: 'Transforming a biopharma platform into a unified and accessible experience.' },
  { image: 'ecobillz.webp', title: 'Making complex financial reconciliation effortless.', description: 'Simplifying an AI-powered fintech platform processing 2.5M documents daily.' },
  { image: 'healthcare.webp', title: 'Making healthcare simpler when it matters most', description: 'Reimagining healthcare access, claims and wellness for 100M+ lives.' },
  { image: 'fitness.webp', title: 'Turning outdoor fitness into an everyday habit', description: 'Connecting physical fitness spaces with personalised workout experiences.' },
  { image: 'adobe.webp', title: 'Making digital learning easier to discover and engage', description: 'Reimagining enterprise learning through intuitive navigation and discovery.' },
  { image: 'isic.webp', title: 'Connecting patients with the care they need', description: 'Simplifying doctor discovery, healthcare navigation and appointment booking.' },
];

const projectImageWidths: Record<string, number> = { 'gilead.webp': 1531, 'ecobillz.webp': 1523, 'healthcare.webp': 1480, 'fitness.webp': 1492, 'adobe.webp': 1306, 'isic.webp': 1508 };
function projectImageSrcSet(file: string) {
  const name = file.replace(/\.webp$/, '');
  return `/assets/${name}-640.webp 640w, /assets/${name}-960.webp 960w, /assets/${file} ${projectImageWidths[file]}w`;
}
const projectImageSizes = '(max-width: 600px) calc(100vw - 40px), (max-width: 900px) calc((100vw - 88px) / 2), (max-width: 1600px) 628px, 1000px';

const experience = [
  { company: 'NxtSol Energy & Infra', role: 'Senior Product Designer', dates: 'Sep’25 - Present' },
  { company: 'Pepper Square Inc.', role: 'Experience Designer & Cinematographer', dates: 'Jun’24 - Jul’25' },
  { company: 'Pepper Square Inc.', role: 'UX UI Designer', dates: 'May’22 - Jun’24' },
  { company: 'Pravaig Dynamics', role: 'UX UI Designer (Contract)', dates: 'Sep’21 - Apr’22' },
  { company: 'Bblewrap', role: 'UX UI Design Intern', dates: 'Jun’21 - Sep’22' },
  { company: 'Self employed', role: 'Freelance Designer', dates: 'Jul’20 - Mar’22' },
];

const introHeading = ['Designing complex', 'products into clear,', 'usable experiences.'];
const introDescription = 'I design digital products that simplify complexity, empower users and drive business value. From enterprise platforms to customer-facing experiences — strategic thinking, thoughtful design and purposeful execution.';

function ImpactCounter({ value, suffix = '', decimals = 0 }: { value: number; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (number: number, pad: boolean) => {
    const [whole, fraction] = number.toFixed(decimals).split('.');
    const digits = pad ? whole.padStart(value >= 100 ? 3 : value >= 10 ? 2 : 1, '0') : whole;
    return fraction === undefined ? digits : `${digits}.${fraction}`;
  };
  const [display, setDisplay] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? format(value, false) : format(0, true));

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let started = false;
    const finish = () => {
      started = true;
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      setDisplay(format(value, false));
    };
    const start = () => {
      if (started) return;
      started = true;
      observer?.disconnect();
      const startTime = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - startTime) / 1200, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(format(value * eased, progress < 1));
        if (progress < 1) frame = window.requestAnimationFrame(tick);
      };
      frame = window.requestAnimationFrame(tick);
    };
    const onPreferenceChange = () => { if (preference.matches) finish(); };
    preference.addEventListener('change', onPreferenceChange);
    if (preference.matches) finish();
    else if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      }, { threshold: 0.2 });
      observer.observe(element);
    } else start();
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      preference.removeEventListener('change', onPreferenceChange);
    };
  }, [value, decimals]);

  return <span ref={ref} aria-label={`${value.toFixed(decimals)}${suffix}`} style={{ fontVariantNumeric: 'tabular-nums' }}><span aria-hidden="true">{display}{suffix}</span></span>;
}

function HomeIntro({ loading }: { loading: boolean }) {
  const measureRef = useRef<HTMLDivElement>(null);
  const animateOnLoad = useRef(loading);
  const [stacked, setStacked] = useState(false);

  useLayoutEffect(() => {
    const measure = measureRef.current;
    if (!measure) return;
    const heading = measure.querySelector('.intro-measure-heading');
    const description = measure.querySelector('p');
    if (!heading || !description) return;
    const update = () => setStacked(description.getBoundingClientRect().height > heading.getBoundingClientRect().height);
    const observer = new ResizeObserver(update);
    observer.observe(heading);
    observer.observe(description);
    update();
    return () => observer.disconnect();
  }, []);

  const headingLines = introHeading.map((line, index) => <React.Fragment key={line}><span>{line}</span>{index < introHeading.length - 1 && ' '}</React.Fragment>);
  return <section className={`intro${stacked ? ' intro-stacked' : ''}${animateOnLoad.current ? (loading ? ' intro-awaiting-entrance' : ' intro-entering') : ''}`} aria-labelledby="intro-title">
    <div className="intro-heading-wrap"><h1 id="intro-title">{headingLines}</h1></div>
    <p>{introDescription}</p>
    <div className="intro-measure" ref={measureRef} aria-hidden="true"><div className="intro-heading-wrap"><div className="intro-measure-heading">{headingLines}</div></div><p>{introDescription}</p></div>
  </section>;
}

function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.page img'));
    let loadedImages = 0;
    let active = true;
    let frame = 0;
    let exitTimer: ReturnType<typeof setTimeout> | undefined;
    const started = performance.now();
    images.forEach((image) => {
      // decode() waits for the image to load and be ready to paint.
      image.decode().catch(() => undefined).finally(() => {
        if (active) loadedImages += 1;
      });
    });
    const tick = (now: number) => {
      const elapsed = now - started;
      const timedProgress = Math.min(elapsed / 1200, 1);
      const imageProgress = images.length ? loadedImages / images.length : 1;
      const complete = imageProgress === 1 && timedProgress === 1;
      setCount(complete ? 100 : Math.min(99, Math.floor(Math.min(timedProgress, imageProgress) * 100)));
      if (complete) {
        exitTimer = setTimeout(() => setLeaving(true), 650);
      } else {
        frame = window.requestAnimationFrame(tick);
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frame);
      clearTimeout(exitTimer);
      active = false;
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(onComplete, 450);
    return () => clearTimeout(timer);
  }, [leaving, onComplete]);

  const introduction = 'Shreyan® | Product Designer | London';

  return (
    <div className={`loading-screen${leaving ? ' loading-screen-leaving' : ''}`} role="status" aria-label="Loading portfolio. Shreyan, Product Designer, London.">
      <span className="loading-count" aria-hidden="true">{String(count).padStart(3, '0')}</span>
      <p className="loading-introduction" aria-hidden="true">{introduction}</p>
    </div>
  );
}

const musicTracks = [
  { id: '_65jiIp25NA', title: 'Tu Mera', artist: 'Shreyan Akash Das × 145 Society · Aanushka Kashyap', artwork: '/assets/music/tu-mera.jpg' },
  { id: 'Nr5PV4agBpY', title: 'Hahakaar', artist: 'Shreyan Akash Das × 145 Society ft. Nitul', artwork: '/assets/music/hahakaar-square.webp' },
  { id: 'T_npqQD3aQQ', title: 'Nixaa', artist: 'Shreyan Akash Das × 145 Society', artwork: '/assets/music/nixaa.webp' },
];

type YouTubePlayer = { playVideo: () => void; pauseVideo: () => void; loadVideoById: (id: string) => void; cueVideoById: (id: string) => void; destroy: () => void };
type YouTubeApi = { Player: new (element: HTMLElement, options: { videoId: string; width: string; height: string; playerVars: Record<string, number>; events: { onReady: () => void; onStateChange: (event: { data: number; target: YouTubePlayer }) => void; onError: () => void } }) => YouTubePlayer };
declare global { interface Window { YT?: YouTubeApi; onYouTubeIframeAPIReady?: () => void } }
let youtubeApiPromise: Promise<YouTubeApi> | undefined;

function loadYouTubeApi(): Promise<YouTubeApi> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!youtubeApiPromise) youtubeApiPromise = new Promise((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT?.Player) resolve(window.YT);
      else reject(new Error('YouTube player unavailable'));
    };
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.async = true;
    script.onerror = () => reject(new Error('YouTube player failed to load'));
    document.head.appendChild(script);
  });
  return youtubeApiPromise;
}

function MysteryBox() {
  const [expanded, setExpanded] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);
  const playerHostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YouTubePlayer | null>(null);
  const trackIndexRef = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const open = hovered || pinned;
  const track = musicTracks[trackIndex];

  useEffect(() => {
    const timer = window.setTimeout(() => setExpanded(false), 4000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadYouTubeApi().then((YT) => {
      if (cancelled || !playerHostRef.current) return;
      playerRef.current = new YT.Player(playerHostRef.current, {
        width: '1', height: '1', videoId: musicTracks[trackIndexRef.current].id,
        playerVars: { autoplay: 0, controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: () => { if (!cancelled) setReady(true); },
          onStateChange: (event) => {
            if (cancelled) return;
            setPlaying(event.data === 1);
            if (event.data === 0) {
              const nextIndex = (trackIndexRef.current + 1) % musicTracks.length;
              trackIndexRef.current = nextIndex;
              setTrackIndex(nextIndex);
              event.target.loadVideoById(musicTracks[nextIndex].id);
            }
          },
          onError: () => { if (!cancelled) { setPlaybackError(true); setPlaying(false); } },
        },
      });
    }).catch(() => { if (!cancelled) setPlaybackError(true); });
    return () => { cancelled = true; playerRef.current?.destroy(); playerRef.current = null; };
  }, []);

  const selectTrack = (offset: number) => {
    const nextIndex = (trackIndexRef.current + offset + musicTracks.length) % musicTracks.length;
    trackIndexRef.current = nextIndex;
    setTrackIndex(nextIndex);
    setPlaybackError(false);
    setPinned(true);
    if (playing) playerRef.current?.loadVideoById(musicTracks[nextIndex].id);
    else playerRef.current?.cueVideoById(musicTracks[nextIndex].id);
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) { setHovered(false); setPinned(false); }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setHovered(false); setPinned(false); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onKeyDown); };
  }, [open]);

  return <div className="mystery-widget" ref={boxRef} onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }} onPointerLeave={(event) => { if (event.pointerType === 'mouse') setHovered(false); }}>
    <div className="mystery-player-host" aria-hidden="true"><div ref={playerHostRef} /></div>
    {open && <section className="mystery-player" id="mystery-player" aria-label="Music player">
      <p className="mystery-player-heading">While you explore, enjoy songs I made.</p>
      <div className="mystery-player-art"><img src={track.artwork} alt={`${track.title} artwork`} /></div>
      <div className="mystery-player-track" aria-live="polite"><p className="mystery-player-title">{track.title}</p><p className="mystery-player-artist">{track.artist}</p></div>
      <div className="mystery-player-controls" aria-label="Playback controls">
        <button type="button" aria-label="Previous track" disabled={!ready} onClick={() => selectTrack(-1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 5v14M19 5 9 12l10 7V5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg></button>
        <button type="button" className="mystery-player-play" aria-label={playing ? 'Pause' : 'Play'} disabled={!ready} onClick={() => { setPlaybackError(false); if (playing) playerRef.current?.pauseVideo(); else playerRef.current?.playVideo(); }}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">{playing ? <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /> : <path d="m8 5 11 7-11 7V5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />}</svg></button>
        <button type="button" aria-label="Next track" disabled={!ready} onClick={() => selectTrack(1)}><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 5v14M5 5l10 7-10 7V5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg></button>
      </div>
      {playbackError && <a className="mystery-player-error" href={`https://www.youtube.com/watch?v=${track.id}`} target="_blank" rel="noreferrer">Listen on YouTube</a>}
    </section>}
    <button type="button" className={`mystery-box${expanded ? ' mystery-box-expanded' : ''}`} aria-label="Mystery Box music player" aria-expanded={open} aria-controls={open ? 'mystery-player' : undefined} onClick={() => setPinned((value) => !value)}>
      <span className="mystery-box-label-wrap"><span className="mystery-box-label">Mystery Box</span></span>
      <span className="mystery-box-icon" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M9 18V5.75L19 3.5v12.25M9 8.75l10-2.25M9 18c0 1.1-1.34 2-3 2s-3-.9-3-2 1.34-2 3-2 3 .9 3 2Zm10-2.25c0 1.1-1.34 2-3 2s-3-.9-3-2 1.34-2 3-2 3 .9 3 2Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
    </button>
  </div>;
}

function DetailCallout({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section className="detail-design-challenge" aria-labelledby={id}>
    <div className="detail-design-challenge-inner wrap"><h2 id={id}>{title}</h2><p>{children}</p></div>
  </section>;
}


const stakeholderImages = [
  { src: '/assets/stakeholder-golden-circle-hi.webp', title: 'Golden Circle Workshop' },
  { src: '/assets/stakeholder-human-connect-hi.webp', title: 'Amplifying Human Connect' },
  { src: '/assets/stakeholder-industry-differentiators-hi.webp', title: 'Industry differentiators' },
];

type Intervention = { title: string; problem: string; solution: string; result: string; before: string; after: string };
const interventions: Intervention[] = [
  { title: 'Homepage', problem: 'Fragmented layout and weak hierarchy made the homepage harder to scan and understand quickly.', solution: 'Redesigned the homepage with a cleaner structure, clearer hierarchy, and unified content blocks.', result: 'Faster orientation and improved scannability for first-time visitors.', before: 'home-before.mp4', after: 'home-after.mp4' },
  { title: 'Header Navigation', problem: 'Important destinations buried within multi-level menus with weak visual hierarchy.', solution: 'Structured mega menu with featured pathways, column-based grouping, and jargon-free labeling.', result: 'Faster path selection, reduced cognitive load, better visibility of high-value sections.', before: 'intervention-header-before.webp', after: 'header-nav-after.mp4' },
  { title: 'Search Redesign', problem: 'Low relevance in results, no meaningful filtering, high effort to locate specific content.', solution: 'Predictive search, faceted filters, clearer metadata hierarchy, taxonomy aligned with revised IA.', result: 'Faster time-to-content, reduced search abandonment, higher confidence in discoverability.', before: 'intervention-search-before.webp', after: 'search-after.mp4' },
  { title: 'Pipeline Experience', problem: 'Dense scientific information without clear entry points, high cognitive load for non-experts.', solution: '“Pipeline at a Glance” for rapid orientation, structured data tables, contextual phase explanations.', result: 'Faster understanding of pipeline status, improved credibility, better mixed-expertise support.', before: 'pipeline-before.mp4', after: 'pipeline-after.mp4' },
  { title: 'Medicines Pages', problem: 'Content-heavy layouts with limited hierarchy, important details buried in long text blocks.', solution: 'Modular, scannable content framework with clear section hierarchy and responsive optimizations.', result: 'Improved scanability for HCPs and patients, reduced time to key information.', before: 'intervention-medicines-before.webp', after: 'medicines-after.mp4' },
  { title: 'Inclusion & Diversity', problem: 'Strong brand storytelling but lacked data anchoring and visual structure.', solution: 'Prominent quantitative highlights, structured storytelling blocks, improved section pacing.', result: 'Stronger trust through proof-backed storytelling, better balance between emotion and credibility.', before: 'inclusion-diversity-before.mp4', after: 'inclusion-diversity-after.mp4' },
  { title: 'Stories', problem: 'Content available but not easily explorable. Weak categorization and scanning patterns.', solution: 'Improved card hierarchy, stronger tagging structure, enhanced visual scanning, better content density.', result: 'Faster story discovery, improved media usability, better support for repeat visitors.', before: 'stories-before.mp4', after: 'stories-after.mp4' },
];

function InterventionMedia({ file, label }: { file: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const source = `/assets/interventions/${file}`;
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        video.preload = 'auto';
        video.load();
        observer.disconnect();
      }
    }, { rootMargin: '1000px 0px' });
    observer.observe(video);
    return () => observer.disconnect();
  }, [file]);
  if (!file.endsWith('.mp4')) return <div className="intervention-media intervention-still"><img src={source} alt={label} loading="lazy" /></div>;
  return <div className={`intervention-media${playing ? ' is-playing' : ''}`}>
    <video ref={videoRef} src={`${source}#t=0.001`} preload="none" playsInline onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} aria-label={label} />
    <button type="button" className="intervention-play" aria-label={`${playing ? 'Pause' : 'Play'} ${label}`} onClick={() => { const video = videoRef.current; if (video) { if (video.paused) void video.play().catch(() => setPlaying(false)); else video.pause(); } }}>
      {playing ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h3v14H8zm5 0h3v14h-3z" fill="currentColor" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5v15l12-7.5z" fill="currentColor" /></svg>}
    </button>
  </div>;
}

function ArchitectureImagePreview() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  return <>
    <button type="button" ref={openerRef} className="detail-ia-solution-image" aria-label="Open information architecture sitemap preview" onClick={() => dialogRef.current?.showModal()}>
      <img src="/assets/ia-solution.webp" alt="Gilead website information architecture sitemap" loading="lazy" />
    </button>
    <dialog ref={dialogRef} className="stakeholder-dialog architecture-dialog" aria-label="Information architecture sitemap preview" onClose={() => openerRef.current?.focus()}>
      <button className="stakeholder-dialog-close" type="button" aria-label="Close image preview" onClick={() => dialogRef.current?.close()}><span aria-hidden="true">×</span></button>
      <img src="/assets/ia-solution.webp" alt="Gilead website information architecture sitemap" />
    </dialog>
  </>;
}

function StakeholderAlignment() {
  const [activeImage, setActiveImage] = useState<(typeof stakeholderImages)[number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!activeImage) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [activeImage]);

  return <section className="detail-stakeholder wrap" aria-labelledby="stakeholder-title">
    <h2 id="stakeholder-title">Stakeholder <br />Alignment</h2>
    <div className="detail-stakeholder-body">
      <div className="detail-stakeholder-copy">
        <p>Because this was a regulated, high-stakes digital ecosystem, the redesign could not be driven by UX best practice alone.<br />It needed alignment across brand, medical, investor, content, and engineering stakeholders.</p>
        <p>I facilitated stakeholder workshops and follow-up conversations to understand strategic priorities, audience expectations, publishing workflows, and future content needs.</p>
      </div>
      <div className="detail-stakeholder-images">
        {stakeholderImages.map(image => <button type="button" key={image.src} aria-label={`Open ${image.title} preview`} onClick={event => { openerRef.current = event.currentTarget; setActiveImage(image); }}>
          <img src={image.src} alt={image.title} loading="lazy" />
        </button>)}
      </div>
      <p className="detail-stakeholder-hint">Click images to open preview</p>
    </div>
    <dialog className="stakeholder-dialog" ref={dialogRef} aria-label={activeImage ? `${activeImage.title} preview` : 'Image preview'} onClose={() => { setActiveImage(null); openerRef.current?.focus(); }}>
      <button className="stakeholder-dialog-close" type="button" aria-label="Close image preview" onClick={() => dialogRef.current?.close()}><span aria-hidden="true">×</span></button>
      {activeImage && <img src={activeImage.src} alt={activeImage.title} />}
    </dialog>
  </section>;
}

const fintechInterventions = [
  {
    title: 'Reports Overview',
    problem: 'Report management was list-heavy and required users to manually scan for missing uploads, failures, or reconciliation issues',
    solution: 'Introduced a calendar-driven, status-aware workspace where users could view reconciliation health by date, filter reports, search high-volume uploads, and identify failures quickly.',
    result: <>Reduced daily reconciliation checks from <strong>20+ minutes</strong> to <strong>under 6 minutes.</strong></>,
    images: [{ file: 'reports-overview', alt: 'Reports overview with a reconciliation calendar and report status list' }],
  },
  {
    title: 'Report Detail Screen',
    problem: 'Users had to interpret raw technical data and unclear status messages to understand whether a report had uploaded, failed, or needed action.',
    solution: 'Redesigned the report detail view with clearer metadata, status-driven visual language, contextual CTAs, and clickable error indicators.',
    result: 'Finance teams could identify upload issues faster and act without relying on support escalation.',
    images: [{ file: 'report-detail', alt: 'Report detail screen showing upload statuses and report metadata' }],
  },
  {
    title: 'Reconciliation Dashboard',
    problem: 'Comparing reports across sources such as OLO and Zomato required manual switching and interpretation.',
    solution: 'Created a unified dashboard with source comparison cards, reconciliation KPIs, discrepancy breakdowns, trend lines, timestamps, and drill-down CTAs.',
    result: 'Turned reconciliation from a manual report-checking task into a proactive monitoring workflow.',
    images: [{ file: 'reconciliation-dashboard', alt: 'Reconciliation dashboard comparing OLO and Zomato reports' }],
  },
  {
    title: 'Standard Report Setup',
    problem: 'Creating recurring report workflows was configuration-heavy and difficult for non-technical users.',
    solution: 'Designed a clearer setup flow for configuring report types, schedules, and automated reconciliation needs.',
    result: 'Helped teams set up repeatable workflows with less dependency on technical support.',
    images: Array.from({ length: 6 }, (_, index) => ({ file: `setup-${index + 1}`, alt: `Standard report setup flow, screen ${index + 1}` })),
  },
];

function FintechInterventions() {
  return <section className="fintech-interventions wrap" aria-labelledby="fintech-interventions-title">
    <div className="fintech-interventions-intro">
      <h2 id="fintech-interventions-title">Key UX<br />Interventions</h2>
      <p>Alongside IA and design system work, several high-traffic templates required focused page-level improvements.</p>
    </div>
    <div className="fintech-interventions-list">
      {fintechInterventions.map(item => <article className="fintech-intervention" key={item.title}>
        <h3>{item.title}</h3>
        <div className="fintech-intervention-summary">
          <div className="fintech-intervention-problem"><h4>Problem</h4><p>{item.problem}</p></div>
          <div className="fintech-intervention-solution"><h4>Solution</h4><p>{item.solution}</p></div>
          <div className="fintech-intervention-result"><h4>Result</h4><p>{item.result}</p></div>
        </div>
        <div className="fintech-intervention-images">
          {item.images.map(image => <img key={image.file} src={`/assets/fintech-intervention-${image.file}.webp`} alt={image.alt} loading="lazy" />)}
        </div>
      </article>)}
    </div>
  </section>;
}

const healthcareInterventions = [
  {
    title: 'Health Card / E-Card Access',
    problem: 'Users reported issues downloading e-cards. In a healthcare insurance context, this is a critical failure because the e-card may be needed at hospitals for cashless admission or identity verification.',
    solution: 'Designed a dedicated “All your e-cards at one place” section with clear member details, enrolment number, employee number, relationship, corporate name, validity, download, and share actions.',
    result: 'Made e-card access more visible, predictable, and usable during hospital visits or insurance verification.',
    image: 'ecard', alt: 'Health card access design showing the e-card on the mobile home screen',
  },
  {
    title: 'Cashless Intimation Flow',
    problem: 'Cashless intimation is a high-priority task, but users needed a simpler way to raise and track requests without going through confusing insurance steps.',
    solution: 'Designed a quick cashless intimation flow that could be completed in three clear steps. Added a dedicated tracking area so users could monitor all cashless intimations in one place.',
    result: 'Reduced the perceived complexity of raising a cashless request and gave users more confidence after submission.',
    image: 'cashless', alt: 'Cashless intimation and tracking screens',
  },
  {
    title: 'Claims Submission & Tracking',
    problem: 'User complaints mentioned claim forms resetting, incorrect document uploads, and lack of a delete option for wrong documents.',
    solution: 'Recommended a guided claim flow with autosave, progress visibility, document preview, delete/replace controls, and clear claim status updates.',
    result: 'Helped users avoid restarting long forms and reduced dependency on customer support for simple correction tasks.',
    image: 'claims', alt: 'Four screens showing reimbursement submission and claim tracking',
  },
  {
    title: 'Policy Visibility',
    problem: 'Some users reported that the app showed “no policy associated” with their account, preventing them from accessing benefits and claim services.',
    solution: 'Created a stronger policy/member dashboard where policy status, linked members, active benefits, and next actions are visible immediately after login.',
    result: 'Improved user confidence by making insurance eligibility and available services easier to confirm.',
    image: 'policy', alt: 'Policy dashboard showing covered members and insurance details',
  },
  {
    title: 'Network Hospital Search',
    problem: 'Finding the right network hospital is one of the most important tasks in a TPA app, especially for cashless treatment.',
    solution: 'Designed a “quickly search for nearby hospitals” flow with location-based discovery, hospital cards, filters, and direct access to hospital details.',
    result: 'Made hospital discovery faster and more action-oriented for users looking for care.',
    image: 'hospitals', alt: 'Nearby network hospital search and hospital details screens',
  },
  {
    title: 'Health Check Booking',
    problem: 'Preventive care and health check services were present but needed a clearer booking journey.',
    solution: 'Designed a four-step booking flow: select a health check, select a hospital, add patients, and confirm booking.',
    result: 'Turned health check booking into a guided, linear flow that users could understand quickly.',
    image: 'checkups', alt: 'Four screens showing the health check booking journey',
  },
  {
    title: 'Wellness & Gamified Engagement',
    problem: 'The app needed better retention beyond claims and insurance. Users may only return during emergencies unless the app gives them ongoing health value.',
    solution: 'Created wellness-led service cards such as Vidal Fitness Core, Vidal Health Core, packages for professionals, women’s health services, health blogs, health risk assessment, body fat calculator, baby bump tracker, and health logs.',
    result: 'Expanded the app’s role from problem-solving during claims to everyday health engagement.',
    image: 'wellness', alt: 'Wellness screens for baby bump tracking, height prediction, body fat calculation, and blogs',
  },
];

function HealthcareInterventions() {
  return <section className="fintech-interventions healthcare-interventions wrap" aria-labelledby="healthcare-interventions-title">
    <div className="fintech-interventions-intro"><h2 id="healthcare-interventions-title">Key UX<br />Interventions</h2></div>
    <div className="fintech-interventions-list">
      {healthcareInterventions.map(item => <article className="fintech-intervention" key={item.title}>
        <h3>{item.title}</h3>
        <div className="fintech-intervention-summary">
          <div className="fintech-intervention-problem"><h4>Problem</h4><p>{item.problem}</p></div>
          <div className="fintech-intervention-solution"><h4>Solution</h4><p>{item.solution}</p></div>
          <div className="fintech-intervention-result"><h4>Result</h4><p>{item.result}</p></div>
        </div>
        <div className="fintech-intervention-images"><img src={`/assets/healthcare-intervention-${item.image}-2x.webp`} alt={item.alt} loading="lazy" /></div>
      </article>)}
    </div>
  </section>;
}

const fitnessInterventions = [
  { title: 'Personalised Onboarding', problem: 'Users felt the app lacked personalisation and did not adapt to their preferences or workout needs.', solution: 'Introduced onboarding questions after login to understand user preferences, goals, and workout context. After registration, users could search for their home Fitness Court and begin their fitness journey.', result: 'Created a more relevant first-time experience and helped users connect the app to their local Fitness Court from the beginning.', image: 'onboarding', alt: 'Three personalised onboarding screens' },
  { title: 'Home Fitness Court Setup', problem: 'Users needed a clearer way to connect with their local Fitness Court instead of treating the app as a generic workout library.', solution: 'Added a flow where users could search for and select their home Fitness Court after completing onboarding.', result: 'Made the app feel more local, personal, and connected to the user’s actual outdoor workout space.', image: 'court', alt: 'Home Fitness Court selection screen' },
  { title: 'Workout Discovery by Fitness Court Zones', problem: 'Users struggled to quickly find the workout content they needed during sessions.', solution: 'Allowed users to select workouts based on the 7 zones of the Fitness Court: Core, Squat, Push, Lunge, Pull, Agility, and Bend. This matched the physical structure of the Fitness Court and made the app easier to use on-site.', result: 'Reduced confusion by aligning the digital workout structure with the real-world court layout.', image: 'zones', alt: 'Workout discovery screen organised by Fitness Court zones' },
  { title: 'Workout Discovery by Fitness Level', problem: 'A one-size-fits-all workout experience made the app less useful for users with different abilities and goals.', solution: 'Added level-based workout browsing so users could choose sessions based on their ability, comfort, or training intensity.', result: 'Made the app more inclusive for beginners, regular users, and advanced fitness users.', image: 'level', alt: 'Workout discovery screens with fitness levels' },
  { title: 'Trainer-Led Workout Videos', problem: 'Users complained that workout videos did not always play or were difficult to access, reducing trust in the app.', solution: 'Redesigned the workout screens to highlight different fitness trainers and their recommended training videos.', result: 'Made workout guidance more visible, structured, and motivating for users at the court.', image: 'trainers', alt: 'Trainer-led workout video screen' },
  { title: 'One-Tap Check-In', problem: 'Users found it frustrating to manually open the app and set up their time at the court.', solution: 'Introduced a quick check-in interaction so users could begin their session with one tap.', result: 'Reduced setup friction and made the app feel faster during real workout situations.', image: 'checkin', alt: 'Fitness Court check-in screens' },
  { title: 'Geofencing-Based Workout Prompt', problem: 'Users wanted the app to feel more automated and responsive when they arrived at a Fitness Court.', solution: 'Used geofencing so the app could recognise when the user is near a Fitness Court and prompt them to start working out.', result: 'Turned location into a motivational trigger and reduced the effort needed to begin a session.', image: 'geofencing', alt: 'Location-based Fitness Court workout prompt' },
  { title: 'Apple Health Integration', problem: 'Users wanted to monitor progress and stay connected with their daily fitness updates.', solution: 'Integrated Apple Health so users could view daily updates and connect outdoor Fitness Court activity with their broader fitness data.', result: 'Helped users see the value of Fitness Court workouts as part of their wider health routine.', image: 'health', alt: 'Fitness progress screen and Apple Health integration' },
];

function FitnessInterventions() {
  return <section className="fintech-interventions fitness-interventions wrap" aria-labelledby="fitness-interventions-title">
    <div className="fintech-interventions-intro"><h2 id="fitness-interventions-title">Key UX<br />Interventions</h2></div>
    <div className="fintech-interventions-list">
      {fitnessInterventions.map(item => <article className="fintech-intervention" key={item.title}>
        <h3>{item.title}</h3>
        <div className="fintech-intervention-summary">
          <div className="fintech-intervention-problem"><h4>Problem</h4><p>{item.problem}</p></div>
          <div className="fintech-intervention-solution"><h4>Solution</h4><p>{item.solution}</p></div>
          <div className="fintech-intervention-result"><h4>Result</h4><p>{item.result}</p></div>
        </div>
        <div className="fintech-intervention-images"><img src={`/assets/fitness-intervention-${item.image}-2x.webp`} alt={item.alt} loading="lazy" /></div>
      </article>)}
    </div>
  </section>;
}

function FitnessImpact({ detailed = false }: { detailed?: boolean }) {
  const titleId = detailed ? 'fitness-detail-impact-title' : 'fitness-impact-title';
  return <section className={`impact fitness-impact wrap${detailed ? ' fitness-impact-detail' : ''}`} aria-labelledby={titleId}>
    {!detailed && <div className="challenge-rule" aria-hidden="true" />}
    {!detailed && <p className="challenge-label impact-label">Impact</p>}
    <h2 id={titleId}>Projected design outcomes</h2>
    <div className="fitness-impact-cards">
      <article><p className="fitness-impact-value"><ImpactCounter value={50} suffix="%" /></p><p>Faster workout start</p></article>
      <article><p className="fitness-impact-value"><ImpactCounter value={40} suffix="%" /></p><p>Improved discoverability</p></article>
      <article><p className="fitness-impact-value"><ImpactCounter value={35} suffix="%" /></p><p>Increase in engagement</p></article>
      <article><p className="fitness-impact-value"><ImpactCounter value={45} suffix="%" /></p><p>Reduction in manual setup</p></article>
    </div>
  </section>;
}

function FintechImpact({ detailed = false }: { detailed?: boolean }) {
  return <section className={`impact fintech-impact wrap${detailed ? ' detail-impact' : ''}`} aria-labelledby="fintech-impact-title">
    {!detailed && <><div className="challenge-rule" aria-hidden="true" /><p className="challenge-label impact-label">Impact</p></>}
    <h2 id="fintech-impact-title">A more informed and efficient finance team</h2>
    <div className="impact-cards">
      <article className="impact-card fintech-impact-card">
        <h3>Faster reconciliation</h3>
        <div><p className="fintech-impact-value"><ImpactCounter value={20} suffix="+" /> mins → &lt; <ImpactCounter value={6} /> mins</p><p className="fintech-impact-description">for daily checks</p></div>
      </article>
      <article className="impact-card fintech-impact-card">
        <h3>Reduce support dependency</h3>
        <div><p className="fintech-impact-value"><ImpactCounter value={15} suffix="%" /></p><p className="fintech-impact-description">fewer routine support queries</p></div>
      </article>
      <article className="impact-card fintech-impact-card">
        <h3>Improved usability</h3>
        <div><p className="fintech-impact-value"><ImpactCounter value={4.5} decimals={1} />/5</p><p className="fintech-impact-description">user satisfaction in testing</p></div>
      </article>
    </div>
  </section>;
}

function HealthcareImpact({ detailed = false }: { detailed?: boolean }) {
  const titleId = detailed ? 'healthcare-detail-impact-title' : 'healthcare-impact-title';
  return <section className={`impact healthcare-impact wrap${detailed ? ' detail-impact' : ''}`} aria-labelledby={titleId}>
    {!detailed && <><div className="challenge-rule" aria-hidden="true" /><p className="challenge-label impact-label">Impact</p></>}
    <h2 id={titleId}>Making healthcare journeys simpler</h2>
    <div className="healthcare-impact-cards">
      <article><p className="healthcare-impact-value"><ImpactCounter value={45} suffix="%" /></p><p>Fewer steps in cashless intimation</p></article>
      <article><p className="healthcare-impact-value"><ImpactCounter value={32} suffix="%" /></p><p>Faster claim submission</p></article>
      <article><p className="healthcare-impact-value"><ImpactCounter value={60} suffix="%" /></p><p>Improved service discoverability</p></article>
    </div>
  </section>;
}

function FitnessCaseStudy({ detailed, onChangeView }: { detailed: boolean; onChangeView: (detailed: boolean) => void }) {
  return <main className="case-study fitness-case-study">
    <div id="case-study-panel" role="tabpanel" aria-labelledby={detailed ? 'case-tab-detail' : 'case-tab-overview'}>
      <section aria-labelledby="case-title">
        <div className="case-heading"><div className="wrap"><h1 id="case-title">Redesigning a fitness app for outdoor workout engagement</h1></div></div>
        <div className="fitness-visual"><img src="/assets/fitness-hero-2x.webp" alt="Outdoor fitness app displayed on a phone beside an athlete" /></div>
        <div className="case-summary wrap"><h2>Project description</h2><p>The Fitness Court app needed to connect a strong outdoor fitness experience with useful digital guidance. I redesigned key journeys to help users find courts, start workouts and follow their progress.</p></div>
        {detailed ? <dl className="case-details case-details-expanded fitness-details fitness-details-expanded wrap">
          <div><dt>Role</dt><dd><strong>Experience Designer</strong><p>Worked across product strategy, user pain-point analysis, onboarding structure, workout journey redesign, gamification direction, and high-fidelity mobile app screens.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd><strong>Mobile App UX · Fitness Engagement · Workout Discovery · Gamified Experience</strong><p>Redesigned key app journeys including onboarding, home Fitness Court setup, workout selection, trainer-led video discovery, progress tracking, Apple Health connection, and location-based check-in.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd><strong>5.7M registered users · $126M raised · 143M outdoor minutes · 1.92B calories burned</strong><p>Publicly, National Fitness Campaign describes its mission as building healthy communities and funding 5,000 outdoor Fitness Courts across America by 2030.</p></dd></div>
        </dl> : <dl className="case-details fitness-details wrap">
          <div><dt>Role</dt><dd>Experience Designer</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd>Mobile App UX · Fitness Engagement · Workout Discovery · Gamified Experience</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd>5.7M registered users · $126M raised · 143M outdoor minutes · 1.92B calories burned</dd></div>
        </dl>}
      </section>
      {detailed && <section className="detail-overview fitness-detail-overview wrap" aria-labelledby="fitness-detail-overview-title">
        <h2 id="fitness-detail-overview-title">Overview</h2>
        <div>
          <p>National Fitness Campaign is a public-health initiative that brings free outdoor fitness spaces to communities through the Fitness Court. The companion app helps users discover nearby courts, access guided workouts, track progress, and stay connected to their fitness journey.</p>
          <p>Despite the strong physical experience, the app felt outdated and lacked motivation, personalisation, and seamless workout access. The redesign focused on creating a more engaging, personalised, and location-aware experience that helps users start workouts faster and stay consistent with their fitness goals.</p>
        </div>
      </section>}
      {detailed && <section className="detail-overview fitness-detail-problem wrap" aria-labelledby="fitness-detail-problem-title">
        <h2 id="fitness-detail-problem-title">Problem</h2>
        <div>
          <p>The Fitness Court app was connected to a strong real-world fitness movement, but the digital experience did not match the energy, accessibility, and motivation of the outdoor Fitness Court itself.</p>
          <p>Users wanted a simple way to input stats, monitor progress, start workouts at the court, access videos, and personalise the experience. Instead, they described the app as outdated, unreliable, difficult to open during workouts, and not valuable enough to return to regularly.</p>
          <p>This created a gap between the physical infrastructure and the digital product. The Fitness Court encouraged movement, but the app did not consistently support users before, during, and after their workout.</p>
        </div>
      </section>}
      {detailed && <DetailCallout id="fitness-client-feedback-title" title="Client feedback">{"\"Users should not have to fight with the app before they start a workout. The Fitness Court experience is designed to be free, active, and accessible, so the app needed to feel just as immediate, motivating, and easy to use.\""}</DetailCallout>}
      {detailed && <section className="detail-discovery fitness-usability wrap" aria-labelledby="fitness-usability-title">
        <h2 id="fitness-usability-title">Core Usability<br />Issues</h2>
        <div className="detail-audit-cards">
          <article><h3>Poor Workout Access</h3><p>Users reported difficulty opening the content they wanted to use during a workout.</p></article>
          <article><h3>Manual Workout Setup</h3><p>Users found it frustrating to open the app and manually set up their time at the court.</p></article>
          <article><h3>Weak Progress Tracking</h3><p>Users wanted a straightforward way to input stats and monitor progress while using the app.</p></article>
          <article><h3>Lack of Personalisation</h3><p>Users wanted the app to adapt to their preferences, fitness level, and progress.</p></article>
          <article><h3>Outdated Visual Experience</h3><p>Users felt the app looked old, which affected trust and motivation.</p></article>
          <article><h3>Low Motivation</h3><p>The app did not provide enough reason for users to return or stay consistent.</p></article>
        </div>
      </section>}
      {detailed && <section className="detail-ia-solution fintech-challenges fitness-challenges" aria-labelledby="fitness-challenges-title">
        <div className="wrap">
          <div className="fintech-challenges-intro">
            <h2 id="fitness-challenges-title">Challenges</h2>
            <p>The challenge was to create <strong>a seamless connection between the physical Fitness Court</strong> and the digital app experience. Users needed quick access to workouts, guidance, and progress tracking without disrupting their outdoor workout flow.</p>
          </div>
          <ol className="detail-ia-solution-list">
            {[
              'Ensure the app complements the on-site Fitness Court experience with fast access to workouts and trainers.',
              'Create a more engaging experience that encourages users to return and stay consistent.',
              'Help users easily find and start workouts across the 7 Fitness Court training zones.',
              'Provide personalised workout recommendations based on fitness level and goals.',
              'Reduce setup friction through location-based check-ins and automated workout prompts.',
            ].map((challenge, index) => <li key={challenge}>
              {index > 0 && <div className="detail-ia-solution-rule" aria-hidden="true"><img src="/assets/ia-solution-rule.svg" alt="" /></div>}
              <span className="detail-ia-solution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
              <p>{challenge}</p>
            </li>)}
          </ol>
        </div>
      </section>}
      {detailed && <DetailCallout id="fitness-design-challenge-title" title="Design Challenge">How might we redesign the Fitness Court app so users can easily discover courts, start workouts, track progress, and stay motivated through a personalised outdoor fitness experience?</DetailCallout>}
      {detailed && <section className="detail-discovery fitness-design-process wrap" aria-labelledby="fitness-design-process-title">
        <h2 id="fitness-design-process-title">Design Process</h2>
        <div className="fintech-process-content">
          <p className="detail-discovery-intro">A focused mobile redesign approach across strategy, research, and design.</p>
          <ol className="fintech-process-list">
            {[
              ['Strategy', 'Defined the app’s role within the larger NFC ecosystem: helping users move from awareness to court discovery, workout participation, progress tracking, and repeat engagement.'],
              ['Research', 'Analysed user complaints from the existing app experience. Feedback showed that users wanted faster workout access, better progress tracking, personalisation, automation, and a more modern interface.'],
              ['User Pain-Point Definition', 'Grouped complaints into key themes: outdated UI, low motivation, poor workout access, weak personalisation, manual setup friction, and unreliable video experience.'],
              ['Journey Redesign', 'Restructured the app around core journeys: onboarding, home Fitness Court selection, workout discovery, trainer-led sessions, check-in, Apple Health connection, and progress updates.'],
              ['Gamification Direction', 'Introduced engagement mechanics such as workout challenges, progress visibility, court check-ins, trainer recommendations, and goal-based workout discovery.'],
              ['Prototyping', 'Created redesigned mobile screens for onboarding, workout selection, fitness court setup, Apple Health connection, geofenced check-in, and trainer-led workout sessions.'],
            ].map(([title, description], index) => <li key={title}>
              <article className="fintech-process-card">
                <div className="fintech-process-card-header"><h3>{title}</h3><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></div>
                <p>{description}</p>
              </article>
            </li>)}
          </ol>
        </div>
      </section>}
      {detailed && <section className="detail-strategy fitness-strategy wrap" aria-labelledby="fitness-strategy-title">
        <h2 id="fitness-strategy-title">Experience<br />Strategy</h2>
        <div className="detail-strategy-cards">
          <article><h3>Start Fast</h3><p>Reduce the time between opening the app and starting a workout.</p></article>
          <article><h3>Personalise the Journey</h3><p>Use onboarding questions, fitness level, home court selection, and user preferences to make the experience feel relevant.</p></article>
          <article><h3>Connect to the Court</h3><p>Use geofencing and home Fitness Court selection to make the app feel connected to the user’s real-world workout location.</p></article>
          <article><h3>Make Progress Visible</h3><p>Help users track stats, daily updates, workout history, and Apple Health data to create a stronger sense of progress.</p></article>
        </div>
      </section>}
      {detailed && <DetailCallout id="fitness-strategic-shift-title" title="Strategic Shift">From a static workout app to a location-aware outdoor fitness companion that motivates users before, during, and after their Fitness Court session.</DetailCallout>}
      {detailed && <FitnessInterventions />}
      {detailed && <FitnessImpact detailed />}
      {!detailed && <>
      <section className="challenge fitness-challenge wrap" aria-labelledby="fitness-challenge-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label">The challenge</p>
        <div className="challenge-intro">
          <h2 id="fitness-challenge-title">A strong movement, but a disconnected experience</h2>
          <p>The Fitness Court App was connected to a powerful real-world fitness movement, but the digital experience felt outdated, lacked motivation and personalization, and made it difficult for users to quickly access workouts and track their progress</p>
        </div>
        <div className="challenge-issues">
          <div className="challenge-issue"><h3>Poor workout access</h3><p>Users reported difficulty opening the content they wanted to use during a workout</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Manual workout setup</h3><p>Users found it frustrating to open the app and manually set up workouts</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Weak progress tracking</h3><p>Users wanted a straightforward way to input stats and monitor their fitness journey</p></div>
        </div>
      </section>
      <section className="solution healthcare-solution fitness-solution wrap" aria-labelledby="fitness-solution-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label solution-label">The solution</p>
        <div className="challenge-intro solution-intro">
          <h2 id="fitness-solution-title">A more engaging, location-aware fitness experience</h2>
          <p>Redesign key areas of the app to help users find nearby courts, start workouts faster, follow trainer-led videos, and track their progress. This created a more personalized and motivating outdoor fitness experience</p>
        </div>
        <div className="healthcare-solution-examples">
          <figure className="healthcare-solution-example">
            <img src="/assets/fitness-solution-courts-2x.webp" alt="Fitness Court home screen showing a nearby court and check-in" loading="lazy" />
            <figcaption><h3>Find and check in at nearby courts</h3><p>A location-aware experience to easily discover nearby Fitness Courts and check in with one tap</p></figcaption>
          </figure>
          <figure className="healthcare-solution-example">
            <img src="/assets/fitness-solution-workouts-2x.webp" alt="Fitness Court screen showing trainer-led workouts" loading="lazy" />
            <figcaption><h3>Guided, trainer-led workouts</h3><p>Easy access to guided workouts based on the 7 Fitness Court zones, with trainer videos and fitness level options</p></figcaption>
          </figure>
          <figure className="healthcare-solution-example">
            <img src="/assets/fitness-solution-progress-2x.webp" alt="Fitness Court health stats showing check-ins and activity" loading="lazy" />
            <figcaption><h3>Track progress and stay motivated</h3><p>A cleaner way to monitor progress with stats, achievements, and Apple Health integration</p></figcaption>
          </figure>
        </div>
      </section>
      <FitnessImpact />
      <div className="case-process wrap">
        <button type="button" onClick={() => onChangeView(true)}>Explore the complete design process</button>
      </div>
      </>}
    </div>
  </main>;
}

function HealthcareCaseStudy({ detailed, onChangeView }: { detailed: boolean; onChangeView: (detailed: boolean) => void }) {
  return <main className="case-study healthcare-case-study">
    <div id="case-study-panel" role="tabpanel" aria-labelledby={detailed ? 'case-tab-detail' : 'case-tab-overview'}>
      <section aria-labelledby="case-title">
        <div className="case-heading"><div className="wrap"><h1 id="case-title">Transforming a healthcare platform, making preventive care more accessible</h1></div></div>
        <div className="healthcare-visual wrap"><img src="/assets/healthcare-hero-bento-2x.webp" alt="Vidal Health mobile app designs, healthcare services and wellness card" /></div>
        <div className="case-summary wrap"><h2>Project description</h2><p>Users needed to access healthcare and insurance services quickly, often under pressure. I redesigned key journeys to make essential tasks easier to find and complete.</p></div>
        {detailed ? <dl className="case-details case-details-expanded healthcare-details healthcare-details-expanded wrap">
          <div><dt>Role</dt><dd><strong>Experience Designer</strong><p>Led the end-to-end design process across research, user flows, information architecture, visual design, and high-fidelity mobile experiences.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd><strong>Mobile App · Healthcare Experience · Wellness Services</strong><p>Reimagined the preventive healthcare journey by simplifying appointment booking, improving service discovery, enhancing health benefit visibility, and creating a more intuitive mobile experience.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd>100M+ lives served<br />12,000+ network hospitals<br />800+ cities</dd></div>
        </dl> : <dl className="case-details healthcare-details wrap">
          <div><dt>Role</dt><dd>Experience Designer</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd>Mobile App · Healthcare Experience · Wellness Services</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd>100M+ lives served</dd></div>
        </dl>}
      </section>
      {detailed && <section className="detail-overview healthcare-detail-overview wrap" aria-labelledby="healthcare-detail-overview-title">
        <h2 id="healthcare-detail-overview-title">Overview</h2>
        <div>
          <p>Vidal Health is a digital healthcare platform focused on preventive wellness, helping users discover health services, book diagnostic tests, access wellness programs, and manage their healthcare needs through a single mobile experience.</p>
          <p>The platform offered a wide range of healthcare services, but the experience felt fragmented and overwhelming. Users struggled to understand available benefits, navigate multiple service categories, and complete healthcare-related tasks with confidence.</p>
        </div>
      </section>}
      {detailed && <section className="detail-overview healthcare-detail-problem wrap" aria-labelledby="healthcare-detail-problem-title">
        <h2 id="healthcare-detail-problem-title">Problem</h2>
        <div>
          <p>The challenge wasn't a lack of healthcare services. The product was not limited by features. It was limited by accessibility.</p>
          <p>Users came to the app for urgent and practical needs: downloading an e-card, submitting a claim, correcting uploaded documents, finding a hospital, or raising a cashless intimation. However, user complaints showed that routine tasks often broke down due to crashes, repeated form resets, poor response time, missing policy information, repeated patient-detail entry, and lack of control over incorrect document uploads.</p>
        </div>
      </section>}
      {detailed && <DetailCallout id="healthcare-design-challenge-title" title="Client feedback">{"\"Preventive healthcare should feel accessible, not complicated. Users shouldn't have to navigate multiple screens, understand healthcare jargon, or search extensively to find the services they need. The experience should guide them naturally from awareness to action.\""}</DetailCallout>}
      {detailed && <section className="detail-discovery healthcare-usability wrap" aria-labelledby="healthcare-usability-title">
        <h2 id="healthcare-usability-title">Core Usability<br />Issues</h2>
        <div className="detail-audit-cards">
          <article><h3>Complex Service Discovery</h3><p>Users struggled to quickly find relevant healthcare services.</p></article>
          <article><h3>Fragmented User Journeys</h3><p>Key healthcare tasks were spread across disconnected experiences.</p></article>
          <article><h3>Low Preventive Care Engagement</h3><p>Wellness programs and health screenings lacked visibility.</p></article>
          <article><h3>Information Overload</h3><p>Too many options made decision-making difficult.</p></article>
          <article><h3>Lack of Visual Guidance</h3><p>Important actions and next steps were not clearly highlighted.</p></article>
          <article><h3>Performance &amp; Stability Issues</h3><p>App crashes and slow response times affected usability.</p></article>
          <article><h3>Policy Visibility Issues</h3><p>Policy information was missing for some users.</p></article>
          <article><h3>E-Card Access Problems</h3><p>Users faced difficulties downloading e-cards.</p></article>
          <article><h3>Poor Claim Continuity</h3><p>Claim forms reset, forcing users to start over.</p></article>
        </div>
      </section>}
      {detailed && <section className="detail-ia-solution healthcare-challenges" aria-labelledby="healthcare-challenges-title">
        <div className="wrap">
          <div className="healthcare-challenges-intro">
            <h2 id="healthcare-challenges-title">Challenges</h2>
            <p>The biggest challenge was redesigning a healthcare insurance app where every flow carried a different level of urgency. The redesign had to balance trust, speed, and clarity.</p>
          </div>
          <ol className="detail-ia-solution-list">
            {[
              'The challenge was to organise insurance claims, network hospitals, health checks, doctor consultations and others without overwhelming users.',
              'The interface needed to reduce cognitive load because users may open the app during emergencies unlike entertainment or shopping apps.',
              'Important tasks like e-card access, cashless intimation, hospital search, and claim tracking needed stronger visibility.',
              'User complaints around crashes, missing policy details, failed e-card downloads, and claim form resets pointed to a trust problem.',
              'The challenge was to use gamification carefully through wellness progress, health check discovery, and engagement nudges.',
            ].map((challenge, index) => <li key={challenge}>
              {index > 0 && <div className="detail-ia-solution-rule" aria-hidden="true"><img src="/assets/ia-solution-rule.svg" alt="" /></div>}
              <span className="detail-ia-solution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
              <p>{challenge}</p>
            </li>)}
          </ol>
        </div>
      </section>}
      {detailed && <DetailCallout id="healthcare-design-question-title" title="Design Challenge">How might we redesign Vidal Health into a clearer, faster, and more trustworthy healthcare app so users can access insurance, claims, e-cards, hospitals, and wellness services without confusion or support dependency?</DetailCallout>}
      {detailed && <section className="detail-discovery healthcare-design-process wrap" aria-labelledby="healthcare-design-process-title">
        <h2 id="healthcare-design-process-title">Design Process</h2>
        <div className="fintech-process-content">
          <p className="detail-discovery-intro">A focused mobile redesign approach across strategy, research, and design.</p>
          <ol className="fintech-process-list">
            {[
              ['Strategy', 'Mapped the app’s feature ecosystem and identified the highest-value journeys: e-card access, cashless intimation, claim tracking, hospital search, health checks, and wellness engagement.'],
              ['Research', 'Analysed user complaints, app pain points, existing service categories, and Vidal Health’s public-facing value proposition.'],
              ['User Pain-Point Definition', 'Grouped user complaints into themes: performance issues, claim submission friction, missing policy visibility, e-card download failure, repeated data entry, and lack of document correction controls.'],
              ['Information Architecture', 'Reorganised services into clearer user goals: My Health Card, Claims, Cashless Intimation, Hospitals Near Me, Book Health Checks, and Wellness.'],
              ['UX Redesign', 'Created redesigned flows for key tasks, including a faster cashless intimation flow, health card access, nearby hospital search, health check booking, and wellness-oriented service cards.'],
              ['UI Direction', 'Developed a fresh visual direction with cleaner cards, softer healthcare-focused visuals, clearer hierarchy, and more intuitive mobile layouts.'],
            ].map(([title, description], index) => <li key={title}>
              <article className="fintech-process-card">
                <div className="fintech-process-card-header"><h3>{title}</h3><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></div>
                <p>{description}</p>
              </article>
            </li>)}
          </ol>
        </div>
      </section>}
      {detailed && <section className="detail-strategy healthcare-strategy wrap" aria-labelledby="healthcare-strategy-title">
        <h2 id="healthcare-strategy-title">Experience<br />Strategy</h2>
        <div className="detail-strategy-cards">
          <article><h3>Saved Context</h3><p>Reduce repeated data entry by making member, patient, and policy information reusable across journeys.</p></article>
          <article><h3>Guided Claims</h3><p>Break claim and cashless workflows into smaller steps with clear progress, saved states, and recovery options.</p></article>
          <article><h3>Wellness as Engagement</h3><p>Use wellness, health checks, blogs, and women’s health services to increase app value beyond claims and emergencies.</p></article>
        </div>
      </section>}
      {detailed && <DetailCallout id="healthcare-strategic-shift-title" title="Strategic Shift">From a service-heavy insurance app to a guided healthcare companion that helps users act quickly, recover from errors, and return for wellness support.</DetailCallout>}
      {detailed && <HealthcareInterventions />}
      {detailed && <HealthcareImpact detailed />}
      {!detailed && <>
      <section className="challenge healthcare-challenge wrap" aria-labelledby="healthcare-challenge-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label">The challenge</p>
        <div className="challenge-intro">
          <h2 id="healthcare-challenge-title">A fragmented healthcare experience</h2>
          <p>The platform offered a wide range of services, but users struggled to understand available benefits, navigate multiple service categories, and confidently complete healthcare-related tasks</p>
        </div>
        <div className="challenge-issues">
          <div className="challenge-issue"><h3>Complex service discovery</h3><p>Users struggle to quickly find relevant healthcare services</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Fragmented user journeys</h3><p>Key healthcare tasks were spread across disconnected experiences</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Lack of visual guidance</h3><p>Important actions and next steps were not clearly highlighted</p></div>
        </div>
      </section>
      <section className="solution healthcare-solution wrap" aria-labelledby="healthcare-solution-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label solution-label">The solution</p>
        <div className="challenge-intro solution-intro">
          <h2 id="healthcare-solution-title">A guided healthcare experience</h2>
          <p>I redesigned key areas of the platform to make it easier for users to access their health card, raise cashless requests, and book health checkups, creating a more intuitive and seamless healthcare experience.</p>
        </div>
        <div className="healthcare-solution-examples">
          <figure className="healthcare-solution-example">
            <img src="/assets/healthcare-solution-card-2x.webp" alt="Vidal Health home screen with health card access" loading="lazy" />
            <figcaption><h3>Health card access</h3><p>Made e-card access more visible and predictable with key member details, validity, and quick action in one place</p></figcaption>
          </figure>
          <figure className="healthcare-solution-example">
            <img src="/assets/healthcare-solution-cashless-2x.webp" alt="Vidal Health cashless request screen" loading="lazy" />
            <figcaption><h3>Cashless intimation</h3><p>Created a clearer way to raise and track cashless requests.</p></figcaption>
          </figure>
          <figure className="healthcare-solution-example">
            <img src="/assets/healthcare-solution-checkups-2x.webp" alt="Vidal Health checkup booking screen" loading="lazy" />
            <figcaption><h3>Health checks booking</h3><p>Created a four-step journey to book health checkups: Select package, choose hospital, add patients and confirm booking</p></figcaption>
          </figure>
        </div>
      </section>
      <HealthcareImpact />
      <div className="case-process wrap">
        <button type="button" onClick={() => onChangeView(true)}>Explore the complete design process</button>
      </div>
      </>}
    </div>
  </main>;
}

function FintechCaseStudy({ detailed, onChangeView }: { detailed: boolean; onChangeView: (detailed: boolean) => void }) {
  return <main className="case-study fintech-case-study">
    <div id="case-study-panel" role="tabpanel" aria-labelledby={detailed ? 'case-tab-detail' : 'case-tab-overview'}>
      <section aria-labelledby="case-title">
        <div className="case-heading"><div className="wrap"><h1 id="case-title">Redesigning a fintech platform<br className="fintech-title-break" /> processing 2.5M documents daily</h1></div></div>
        <div className="case-visual fintech-visual"><img src="/assets/fintech-hero.webp" alt="Ecobillz reconciliation dashboard showing unreconciled value, missing records and mismatched amounts" /></div>
        <div className="case-summary wrap"><h2>Project description</h2><p>Finance teams needed to understand reconciliation issues without navigating technical terminology and dense data. I redesigned key workflows to make reports, discrepancies and next actions clearer.</p></div>
        {detailed ? <dl className="case-details case-details-expanded fintech-details wrap">
          <div><dt>Role</dt><dd><strong>Experience Designer</strong><p>End-to-end UX ownership across domain discovery, workflow redesign, UI prototyping, and product delivery</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd><strong>Product UX · Workflow Redesign · Dashboard UI</strong><p>Simplified reconciliation workflows, redesigned key product screens, and created task-focused interfaces for non-technical finance teams.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd><strong>2.5M documents/day · 350+ customers</strong><p>4-month redesign for a high-volume FinTech platform used across hospitality, QSR, and retail businesses.</p></dd></div>
        </dl> : <dl className="case-details fintech-details wrap">
          <div><dt>Role</dt><dd>Experience Designer</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd>Product UX · Workflow Redesign · Dashboard UI</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd>2.5M documents/day · 350+ customers</dd></div>
        </dl>}
      </section>
      {detailed && <><section className="detail-overview fintech-detail-overview wrap" aria-labelledby="fintech-detail-overview-title">
        <h2 id="fintech-detail-overview-title">Overview</h2>
        <div>
          <p>Ecobillz is an AI-powered FinTech platform that helps businesses capture, organise, and reconcile bills, invoices, settlement reports, payment data, and operational documents in real time.</p>
          <p>The platform was powerful, but its experience was difficult for non-technical finance teams. Complex workflows, developer-led terminology, dense tables, and unclear error states made routine reconciliation tasks feel harder than they needed to be.</p>
        </div>
      </section>
      <section className="detail-overview fintech-detail-overview wrap" aria-labelledby="fintech-detail-problem-title">
        <h2 id="fintech-detail-problem-title">Problem</h2>
        <div>
          <p>The product was not limited by capability. It was limited by usability.</p>
          <p>Finance managers, hotel teams, and outlet owners needed to upload reports, identify mismatches, and resolve reconciliation issues quickly. However, the interface assumed technical understanding and created friction through unclear language, overloaded tables, weak hierarchy, and dead-end workflows.</p>
        </div>
      </section>
      <section className="detail-design-challenge fintech-design-challenge" aria-labelledby="fintech-design-challenge-title">
        <div className="detail-design-challenge-inner wrap">
          <h2 id="fintech-design-challenge-title">Client feedback</h2>
          <blockquote>
            <p>“Finance managers at 5-star properties, QSR outlet and small business owners shouldn't need training sessions to upload a settlement report or fix a mismatch. Our platform is powerful, but our terminology, workflows, and UI assume technical literacy our customers don't have; and shouldn't need.”</p>
            <footer>Dr. Ameet Patil and Nitesh Singh Rathore, Co-Founders, Ecobillz</footer>
          </blockquote>
        </div>
      </section>
      <section className="detail-discovery fintech-usability wrap" aria-labelledby="fintech-usability-title">
        <h2 id="fintech-usability-title">Core Usability<br />Issues</h2>
        <div className="detail-audit-cards">
          <article><h3>Technical terminology</h3><p>Users struggled to understand what actions and data meant.</p></article>
          <article><h3>Information overload</h3><p>Dense tables made it hard to spot priority issues.</p></article>
          <article><h3>Poor error resolution</h3><p>Failed uploads and mismatches did not provide clear next steps.</p></article>
          <article><h3>Weak navigation</h3><p>Users had difficulty finding specific tools and workflows.</p></article>
          <article><h3>Lack of visual hierarchy</h3><p>Primary actions were hidden among secondary functions.</p></article>
        </div>
      </section>
      <section className="detail-ia-solution fintech-challenges" aria-labelledby="fintech-challenges-title">
        <div className="wrap">
          <div className="fintech-challenges-intro">
            <h2 id="fintech-challenges-title">Challenges</h2>
            <div>
              <p>Our biggest challenge was unfamiliarity with financial reconciliation; a concept central to Ecobillz's core functionality. This knowledge gap delayed our understanding of the product for weeks.</p>
              <p>Through multiple product walkthroughs and repeated questioning about features, interfaces, CTAs, and terminology, we gradually built familiarity with reconciliation workflows and the platform's logic.</p>
            </div>
          </div>
          <ol className="detail-ia-solution-list">
            {[
              'Reconciliation workflows, financial terminology, and hospitality operations were completely new to us. This created a steep learning curve',
              'Stakeholders wanted a completely reimagined interface not an iteration. Since our understanding was shaped by the current product, rethinking from scratch felt overwhelming',
              'We experimented with Figma AI to explore layout options but the tool was too early-stage to generate usable results for such a domain-specific problem',
              'The platform assumed technical literacy. We needed to make it accessible to finance managers and outlet owners without technical backgrounds',
            ].map((challenge, index) => <li key={challenge}>
              {index > 0 && <div className="detail-ia-solution-rule" aria-hidden="true"><img src="/assets/ia-solution-rule.svg" alt="" /></div>}
              <span className="detail-ia-solution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
              <p>{challenge}</p>
            </li>)}
          </ol>
        </div>
      </section>
      <DetailCallout id="fintech-design-question-title" title="Design Challenge">How might we simplify a powerful reconciliation platform so that non-technical finance teams can understand, act on, and resolve financial data issues without relying on training or support?</DetailCallout>
      <section className="detail-discovery fintech-design-process wrap" aria-labelledby="fintech-design-process-title">
        <h2 id="fintech-design-process-title">Design Process</h2>
        <div className="fintech-process-content">
          <p className="detail-discovery-intro">A focused redesign approach across research, workflow design, and prototyping.</p>
          <ol className="fintech-process-list">
            {[
              ['Understand the workflow', 'Mapped how finance teams collect reports, compare payment data and identify reconciliation issues. Worked through unfamiliar terminology and hospitality workflows to understand where users needed support.'],
              ['Identify friction', 'Reviewed the existing experience for unclear terminology, dense tables, weak status indicators and errors that did not explain what to do next.'],
              ['Redesign key journeys', 'Created clearer report overview, report detail and reconciliation dashboard experiences, prioritising the information and actions finance teams needed most.'],
              ['Prototype and refine', 'Developed high-fidelity screens for report monitoring, discrepancy review and recurring report setup, with clearer statuses and contextual actions.'],
            ].map(([title, description], index) => <li key={title}>
              <article className="fintech-process-card">
                <div className="fintech-process-card-header"><h3>{title}</h3><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></div>
                <p>{description}</p>
              </article>
            </li>)}
          </ol>
        </div>
      </section>
      <section className="detail-strategy fintech-strategy wrap" aria-labelledby="fintech-strategy-title">
        <h2 id="fintech-strategy-title">Experience<br />Strategy</h2>
        <div className="detail-strategy-cards">
          <article><h3>Plain-language workflows</h3><p>Replace technical system language with terms finance teams already understand</p></article>
          <article><h3>Task-first hierarchy</h3><p>Prioritise what needs action instead of showing all data equally</p></article>
          <article><h3>Guided resolution</h3><p>Help users identify, understand, and fix issues without external support</p></article>
        </div>
      </section>
      <DetailCallout id="fintech-strategic-shift-title" title="Strategic Shift">From a passive <strong className="fintech-shift-emphasis">data repository</strong> to a proactive <strong className="fintech-shift-emphasis">intelligence hub</strong> that shows users what needs attention.</DetailCallout>
      <FintechInterventions />
      <FintechImpact detailed /></>}
      {!detailed && <>
      <section className="challenge fintech-challenge wrap" aria-labelledby="fintech-challenge-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label">The challenge</p>
        <div className="challenge-intro">
          <h2 id="fintech-challenge-title">A powerful platform with a usability gap</h2>
          <p>While Ecobillz was capable of processing large volumes of financial documents, non-technical finance teams found it difficult to understand the data, navigate the platform, and take meaningful action due to complex terminology, dense tables, and unclear states</p>
        </div>
        <div className="challenge-issues">
          <div className="challenge-issue"><h3>Technical terminology</h3><p>Users struggled to understand what actions and data meant.</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Information overload</h3><p>Dense tables made it hard to spot priority issues</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Poor error resolution</h3><p>Failed uploads and mismatches did not provide clear next steps</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Weak navigation</h3><p>Users had difficulty finding specific tools and workflows</p></div>
        </div>
      </section>
      <section className="solution fintech-solution wrap" aria-labelledby="fintech-solution-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label solution-label">The solution</p>
        <div className="challenge-intro solution-intro">
          <h2 id="fintech-solution-title">A clearer and more intuitive experience</h2>
          <p>I redesigned key areas of the platform to present financial data in a clearer, more visual, and user-friendly way, helping users quickly understand their reports, identify mismatches, and take action with confidence</p>
        </div>
        <div className="solution-examples">
          <figure className="solution-example fintech-reports">
            <img src="/assets/fintech-reports-overview.webp" alt="Ecobillz reports overview with a calendar and report status filters" loading="lazy" />
            <figcaption><h3>Reports Overview</h3><p>A clearer calendar-driven view to manage and track all reports, with visible status filters and quick access to key actions</p></figcaption>
          </figure>
          <figure className="solution-example solution-search fintech-report-detail">
            <img src="/assets/fintech-report-detail.webp" alt="Ecobillz report detail showing file statuses and contextual actions" loading="lazy" />
            <figcaption><h3>Report Detail</h3><p>Clearer information hierarchy, visual status indicators, and contextual actions to resolve mismatches faster</p></figcaption>
          </figure>
          <figure className="solution-example fintech-dashboard">
            <img src="/assets/fintech-hero.webp" alt="Ecobillz reconciliation dashboard with financial summaries and discrepancies" loading="lazy" />
            <figcaption><h3>Reconciliation Dashboard</h3><p>A unified view to compare data across sources, track reconciliation status, and identify discrepancies at a glance</p></figcaption>
          </figure>
        </div>
      </section>
      <FintechImpact />
      <div className="case-process wrap">
        <button type="button" onClick={() => onChangeView(true)}>Explore the complete design process</button>
      </div>
      </>}
    </div>
  </main>;
}

function CaseStudy({ detailed, onChangeView }: { detailed: boolean; onChangeView: (detailed: boolean) => void }) {
  return (
    <main className="case-study">
      <div id="case-study-panel" role="tabpanel" aria-labelledby={detailed ? 'case-tab-detail' : 'case-tab-overview'}>
      <section aria-labelledby="case-title">
        <div className="case-heading"><div className="wrap"><h1 id="case-title">Redesigned a Fortune 500 biopharma website into a unified, accessible digital experience</h1></div></div>
        <div className="case-visual"><img src="/assets/biopharma-hero.webp" alt="Gilead website homepage featuring a scientist" /></div>
        <div className="case-summary wrap"><h2>Project description</h2><p>A complex global website made important scientific and corporate information difficult to find. I helped create clearer navigation and reusable patterns for a more unified experience.</p></div>
        {detailed ? <dl className="case-details case-details-expanded wrap">
          <div><dt>Role</dt><dd><strong>Lead UX Designer</strong><p>End-to-end UX ownership across IA, design system, and page templates.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd><strong>IA overhaul · Design system · Redesign</strong><p>Restructured the entire information architecture and built a governed design system.</p></dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd><strong>187+ pages · 120+ stakeholders</strong><p>13-month program with 1,000+ pieces of feedback incorporated.</p></dd></div>
        </dl> : <dl className="case-details wrap">
          <div><dt>Role</dt><dd>Lead UX Designer</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scope</dt><dd>IA overhaul · Design system · Redesign</dd></div>
          <div className="case-divider" aria-hidden="true" />
          <div><dt>Scale</dt><dd>187+ pages · 120+ stakeholders</dd></div>
        </dl>}
      </section>
      {detailed && <>
      <section className="detail-overview wrap" aria-labelledby="detail-overview-title">
        <h2 id="detail-overview-title">Overview</h2>
        <p>Gilead’s global website had grown into a large, content-heavy ecosystem. Over time, different sections had evolved independently, creating inconsistent patterns, deep navigation, duplicated components, and friction for users trying to find high-confidence information quickly.</p>
      </section>
      <section className="detail-problem wrap" aria-labelledby="detail-problem-title">
        <h2 id="detail-problem-title">Problem</h2>
        <div className="detail-problem-body">
          <p className="detail-problem-intro">The website was not failing because of a single broken page. The real problem was systemic.</p>
          <div className="detail-problem-groups">
            <div className="detail-problem-group">
              <h3>User-Facing Problems</h3>
              <div className="detail-problem-items">
                <article><h4>Navigation Complexity</h4><p>Users faced multi-level menus and struggled to locate content under time pressure.</p></article>
                <article><h4>Cognitive Overload</h4><p>Content-heavy pages lacked scaffolding, eroding trust in complex scientific information.</p></article>
              </div>
            </div>
            <div className="detail-problem-group">
              <h3>Business &amp; Operational</h3>
              <div className="detail-problem-items">
                <article><h4>Brand Inconsistency</h4><p>Fragmented UI patterns led to inconsistent components and duplicated effort across teams.</p></article>
                <article><h4>High-Maintenance Costs</h4><p>Legacy publishing workflows required design and engineering for routine content updates.</p></article>
              </div>
            </div>
          </div>
        </div>
      </section>
      <DetailCallout id="detail-design-challenge-title" title="Design Challenge">How might we redesign a global biopharma website so that complex information becomes easier to find, understand, trust, and maintain at scale?</DetailCallout>
      <section className="detail-discovery wrap" aria-labelledby="detail-discovery-title">
        <h2 id="detail-discovery-title">Discovery<br />&amp; Audit</h2>
        <div className="detail-discovery-body">
          <p className="detail-discovery-intro">Before redesigning the interface, I worked through a detailed audit of existing pages, navigation patterns, search behaviour, content structures, and component usage.</p>
          <div className="detail-audit-group">
            <h3>Strengths</h3>
            <div className="detail-audit-cards">
              <article><h4>Scientific Rigor</h4><p>The integrity of peer-reviewed data and whitepapers remained the strongest pillar of the digital experience.</p></article>
              <article><h4>Visual Authenticity</h4><p>Patient photography avoided corporate clichés, effectively conveying empathy and real-world impact.</p></article>
              <article><h4>Educational Content</h4><p>The depth of rare disease information was unmatched, though currently difficult for new users to surface.</p></article>
            </div>
          </div>
          <div className="detail-audit-group">
            <h3>Weaknesses</h3>
            <div className="detail-audit-cards">
              <article><h4>Navigation Depth</h4><p>Users faced a &quot;7-click minimum&quot; to find therapeutic details, leading to massive friction for HCPs seeking clinical data.</p></article>
              <article><h4>Component Drift</h4><p>Over 15 distinct button styles and 8 different header variations across sub-sites created a fragmented experience.</p></article>
              <article><h4>Search Logic</h4><p>Zero metadata filtering resulted in internal search returning outdated PDFs instead of high-priority patient resources.</p></article>
            </div>
          </div>
        </div>
      </section>
      <DetailCallout id="detail-key-takeaway-title" title="Key Takeaway">The website did not need surface-level visual polishing alone. It needed a clearer structure, stronger design governance, and reusable patterns that could scale without increasing cognitive load.</DetailCallout>
      <StakeholderAlignment />
      <section className="detail-takeaways wrap" aria-labelledby="detail-takeaways-title">
        <h2 id="detail-takeaways-title">Key Takeaways</h2>
        <ol className="detail-takeaways-list">
          {[
            <>The experience needed to feel <span>scientific, credible, and patient-centred</span> without <span>overwhelming users</span>.</>,
            <>Patients, HCPs, investors, journalists, and researchers often entered through <span>similar navigation paths</span> but <span>needed different levels of detail</span>.</>,
            <>Individual sections had improved over time, but <span>without shared patterns</span>, the overall experience became <span>fragmented</span>.</>,
            <>Stakeholders needed the website to be modern, but the priority was <span>fast, trustworthy access</span> to <span>complex information</span>.</>,
          ].map((takeaway, index) => <li key={index}>
            <div className="detail-takeaways-rule" aria-hidden="true" />
            <span className="detail-takeaways-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
            <p>{takeaway}</p>
          </li>)}
        </ol>
      </section>
      <DetailCallout id="detail-design-implication-title" title="Design Implication">The solution needed to balance user clarity, business scalability, accessibility, and stakeholder governance.</DetailCallout>
      <section className="detail-strategy wrap" aria-labelledby="detail-strategy-title">
        <h2 id="detail-strategy-title">Experience <br />Strategy</h2>
        <div className="detail-strategy-cards">
          <article><h3>Information-driven</h3><p>Make complex scientific, medical, and corporate information easier to scan and understand.</p></article>
          <article><h3>People-first</h3><p>Support different audience needs without forcing users through confusing or duplicated pathways.</p></article>
          <article><h3>Transparency-conscious</h3><p>Surface critical information clearly, with trust signals, contextual links, and accessible content patterns.</p></article>
        </div>
      </section>
      <section className="detail-takeaways detail-decisions wrap" aria-labelledby="detail-decisions-title">
        <h2 id="detail-decisions-title">Strategic Decisions</h2>
        <ol className="detail-takeaways-list">
          {['Trust is built quickly', 'Users need different depths', 'Cognitive load was the real barrier', 'Findability affects trust'].map((decision, index) => <li key={decision}>
            <div className="detail-takeaways-rule" aria-hidden="true" />
            <span className="detail-takeaways-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
            <p>{decision}</p>
          </li>)}
        </ol>
      </section>
      <section className="detail-ia wrap" aria-labelledby="detail-ia-title">
        <h2 id="detail-ia-title">Information <br />Architecture</h2>
        <div className="detail-ia-body">
          <div className="detail-ia-intro">
            <p>The information architecture became the highest-leverage part of the redesign.</p>
            <p>The old structure reflected internal organisational logic more than user intent. Content was deeply nested, similar pages appeared in inconsistent locations, and high-value information was not always visible from primary navigation.</p>
          </div>
          <h3>IA challenge (Before)</h3>
          <div className="detail-ia-cards">
            {[
              { title: 'Deep & Fragmented Navigation', items: [[1, 'Critical content was buried multiple levels down'], [2, 'Users were forced into exploratory clicking rather than guided access'], [3, 'Orientation became difficult on long journeys']] },
              { title: 'Mental Model Mismatch', items: [[7, 'Content groupings reflected internal org structure more than user expectations'], [8, 'Labels were often generic and not SEO-aligned'], [9, 'Similar content appeared in inconsistent locations']] },
              { title: 'Orphaned & Weakly Connected Pages', items: [[4, 'Key pages were not surfaced through primary navigation'], [5, 'Cross-linking between high-value sections was limited'], [6, 'Users frequently hit dead ends']] },
              { title: 'Labeling & SEO Gaps', items: [[10, 'Repeated patterns behaved differently across sections'], [11, 'Page naming conventions were not optimized for discoverability'], [12, 'Important content had low structural visibility']] },
            ].map(card => <article key={card.title}>
              <h4>{card.title}</h4>
              <ul>{card.items.map(([icon, text]) => <li key={icon}><img src={`/assets/ia-icon-${icon}.svg`} alt="" /><span>{text}</span></li>)}</ul>
            </article>)}
          </div>
        </div>
      </section>
      <section className="detail-takeaways detail-decisions wrap" aria-labelledby="detail-approach-title">
        <h2 id="detail-approach-title">Design Approach</h2>
        <ol className="detail-takeaways-list">
          {['Remove unnecessary depth for high-priority journeys', 'Organize around how people think, not internal org charts', 'Surface high-value content earlier in the journey'].map((approach, index) => <li key={approach}>
            <div className="detail-takeaways-rule" aria-hidden="true" />
            <span className="detail-takeaways-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
            <p>{approach}</p>
          </li>)}
        </ol>
      </section>
      <section className="detail-ia-solution" aria-labelledby="detail-ia-solution-title">
        <div className="wrap">
          <h2 id="detail-ia-solution-title">Information Architecture Solution</h2>
          <ArchitectureImagePreview />
          <ol className="detail-ia-solution-list">
            {[
              'Reduce deep nesting and make priority areas such as pipeline, medicines, investors, and newsroom easier to reach',
              'Designed a structural mega menu that could support breadth without overwhelming users. It used column grouping, featured destinations, and clear hierarchy',
              'Added contextual connections across related sections to reduce dead ends and support lateral discovery',
              'Refine navigation page labels to better match user vocabulary and improve discoverability',
            ].map((item, index) => <li key={item}>
              {index > 0 && <div className="detail-ia-solution-rule" aria-hidden="true"><img src="/assets/ia-solution-rule.svg" alt="" /></div>}
              <span className="detail-ia-solution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}.</span>
              <p>{item}</p>
            </li>)}
          </ol>
        </div>
      </section>
      <section className="detail-design-system wrap" aria-labelledby="detail-design-system-title">
        <div className="detail-design-system-intro">
          <h2 id="detail-design-system-title">Design System</h2>
          <div>
            <p>To support a redesign of this scale, I led the creation of a centralised design system that acted as a shared source of truth for designers, developers, and content teams.</p>
            <p>The system was not just a UI library. It was designed to reduce inconsistency, improve delivery speed, and embed accessibility into reusable patterns.</p>
          </div>
        </div>
        <div className="detail-design-system-board" aria-label="Design system documentation">
          <div className="design-system-colors">
            <div className="design-system-primary-colors">
              <img src="/assets/design-system-primary-hi.webp" alt="Primary colors" loading="lazy" />
              <img src="/assets/design-system-secondary-hi.webp" alt="Secondary colors" loading="lazy" />
            </div>
            <img src="/assets/design-system-neutral-hi.webp" alt="Neutral colors, gradients and data visualization colors" loading="lazy" />
            <img src="/assets/design-system-supporting-hi.webp" alt="Supporting background colors" loading="lazy" />
          </div>
          <div className="design-system-examples">
            <img src="/assets/design-system-typography-hi.webp" alt="Typography guidelines" loading="lazy" />
            <img src="/assets/design-system-iconography-hi.webp" alt="Iconography guidelines" loading="lazy" />
          </div>
          <div className="design-system-examples design-system-controls">
            <img src="/assets/design-system-buttons-hi.webp" alt="Button styles and anatomy" loading="lazy" />
            <img src="/assets/design-system-dropdowns-hi.webp" alt="Dropdown styles and anatomy" loading="lazy" />
          </div>
        </div>
      </section>
      <section className="detail-interventions wrap" aria-labelledby="detail-interventions-title">
        <div className="detail-interventions-intro"><h2 id="detail-interventions-title">Key UX <br />Interventions</h2><p>Alongside IA and design system work, several high-traffic templates required focused page-level improvements.</p></div>
        <div className="intervention-cards">{interventions.map(item => <article className="intervention-card" key={item.title}>
          <h3>{item.title}</h3>
          <div className="intervention-summary">{(['problem', 'solution', 'result'] as const).map(kind => <div className={`intervention-summary-${kind}`} key={kind}><h4>{kind}</h4><p>{item[kind]}</p></div>)}</div>
          <div className="intervention-example"><h4>Before</h4><InterventionMedia file={item.before} label={`${item.title} before redesign`} /></div>
          <div className="intervention-example"><h4>After</h4><InterventionMedia file={item.after} label={`${item.title} after redesign`} /></div>
        </article>)}</div>
      </section>
      <section className="impact detail-impact wrap" aria-labelledby="detail-impact-title">
        <h2 id="detail-impact-title">Driving measurable changes</h2>
        <div className="impact-cards">
          <article className="impact-card"><p className="impact-value"><ImpactCounter value={33} suffix="%" /></p><p className="impact-description">Reduction in average navigation depth</p></article>
          <article className="impact-card"><p className="impact-value"><ImpactCounter value={120} suffix="+" /></p><p className="impact-description">Stakeholders aligned across functions</p></article>
          <article className="impact-card"><p className="impact-value impact-wcag">WCAG <span>2.1 AA</span></p><p className="impact-description">Accessibility compliance across the design system</p></article>
        </div>
      </section>
      <section className="detail-testimonial" aria-label="Gilead client testimonial">
        <div className="wrap">
          <img src="/assets/detail-testimonial-quote.svg" alt="" aria-hidden="true" />
          <blockquote>
            <p>“This redesign was one of the most complex initiatives we’ve undertaken, but the result is a beautiful, modern site that better reflects and communicates Gilead’s life-changing work. The design system didn't just unify our brand; it accelerated our clinical research communications by six months. This is the gold standard for biotech UX.</p>
            <footer>Senior Leader, Brand Strategic Communications at Gilead</footer>
          </blockquote>
        </div>
      </section>
      </>}
      {!detailed && <>
      <section className="challenge wrap" aria-labelledby="challenge-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label">The challenge</p>
        <div className="challenge-intro">
          <h2 id="challenge-title">A complex, content heavy ecosystem</h2>
          <p>Gilead's website had grown into a large content-heavy ecosystem with inconsistent patterns, deep navigation, and duplicate components, making it hard for users to find high-confidence information quickly.</p>
        </div>
        <div className="challenge-issues">
          <div className="challenge-issue"><h3>Navigation complexity</h3><p>Multi-level menus made key content hard to find</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Cognitive overload</h3><p>Content-heavy pages lacked clear structure</p></div>
          <div className="challenge-separator" aria-hidden="true" />
          <div className="challenge-issue"><h3>Brand inconsistency</h3><p>Fragmented UI patterns and duplicated components</p></div>
        </div>
      </section>
      <section className="solution wrap" aria-labelledby="solution-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label solution-label">The solution</p>
        <div className="challenge-intro solution-intro">
          <h2 id="solution-title">A unified digital experience</h2>
          <p>I redesigned key areas of the website to make information easier to find, clearer to understand, and scalable across teams</p>
        </div>
        <div className="solution-examples">
          <figure className="solution-example solution-navigation">
            <img src="/assets/solution-navigation.webp" alt="Gilead header navigation showing the Responsibility mega menu" loading="lazy" />
            <figcaption><h3>Header navigation</h3><p>Structured mega menu with clearer pathways and simplified IA</p></figcaption>
          </figure>
          <figure className="solution-example solution-search">
            <img src="/assets/solution-search.webp" alt="Gilead search results for oncology" loading="lazy" />
            <figcaption><h3>Search redesign</h3><p>Predictive search, better filtering, and a revised taxonomy</p></figcaption>
          </figure>
          <figure className="solution-example solution-pipeline">
            <img src="/assets/solution-pipeline.webp" alt="Gilead pipeline interface with therapeutic area filters" loading="lazy" />
            <figcaption><h3>Pipeline experience</h3><p>Clearer data presentation with contextual phase explanations</p></figcaption>
          </figure>
        </div>
      </section>
      <section className="impact wrap" aria-labelledby="impact-title">
        <div className="challenge-rule" aria-hidden="true" />
        <p className="challenge-label impact-label">Impact</p>
        <h2 id="impact-title">Driving measurable changes</h2>
        <div className="impact-cards">
          <article className="impact-card"><p className="impact-value"><ImpactCounter value={33} suffix="%" /></p><p className="impact-description">Reduction in average navigation depth</p></article>
          <article className="impact-card"><p className="impact-value"><ImpactCounter value={120} suffix="+" /></p><p className="impact-description">Stakeholders aligned across functions</p></article>
          <article className="impact-card"><p className="impact-value impact-wcag">WCAG <span>2.1 AA</span></p><p className="impact-description">Accessibility compliance across the design system</p></article>
        </div>
      </section>
      <div className="case-process wrap">
        <button type="button" onClick={() => onChangeView(true)}>Explore the complete design process</button>
      </div>
      </>}
      </div>
    </main>
  );
}

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const normalizedPath = path.replace(/\/$/, '');
  const [isDetailed, setIsDetailed] = useState(() => normalizedPath === '/work/biopharma/in-detail');
  const isFintech = normalizedPath === '/work/fintech';
  const isHealthcare = normalizedPath === '/work/healthcare';
  const isFitness = normalizedPath === '/work/fitness';
  const isCaseStudy = isFintech || isHealthcare || isFitness || normalizedPath === '/work/biopharma' || normalizedPath === '/work/biopharma/in-detail';
  const nextProjectIndex = isFitness ? 0 : isHealthcare ? 3 : isFintech ? 2 : 1;
  const nextProject = projects[nextProjectIndex];
  const nextProjectPath = ['/work/biopharma', '/work/fintech', '/work/healthcare', '/work/fitness'][nextProjectIndex];
  const [pageTransition, setPageTransition] = useState<'idle' | 'covering' | 'revealing'>('idle');
  const transitionTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [caseHeaderDark, setCaseHeaderDark] = useState(true);
  const [loading, setLoading] = useState(() => !isCaseStudy && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const finishLoading = useCallback(() => setLoading(false), []);
  const [darkBackground, setDarkBackground] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try { return localStorage.getItem('portfolio-theme') === 'dark' ? 'dark' : 'light'; } catch { return 'light'; }
  });
  useEffect(() => {
    try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage can be unavailable in private browsing. */ }
  }, [theme]);
  // The review branch can show the consent UI without loading Google Analytics.
  const analyticsPreviewOnly = !analytics.available && import.meta.env.VITE_GA_PREVIEW_UI === 'true';
  const analyticsPreferencesAvailable = analytics.available || analyticsPreviewOnly;
  const [analyticsConsent, setAnalyticsConsent] = useState<AnalyticsConsent>(() => analyticsPreviewOnly ? null : readAnalyticsConsent());
  const [analyticsPreferencesOpen, setAnalyticsPreferencesOpen] = useState(() => analyticsPreviewOnly || readAnalyticsConsent() === null);
  const analyticsPreferencesTrigger = useRef<HTMLButtonElement>(null);
  const analyticsPreferencesOpenedManually = useRef(false);
  useEffect(() => { analytics.setConsent(analyticsConsent === 'granted'); }, [analyticsConsent]);
  useEffect(() => {
    if (analyticsPreferencesOpen && analyticsPreferencesOpenedManually.current) {
      document.querySelector<HTMLButtonElement>('.analytics-preferences-actions button')?.focus({ preventScroll: true });
    }
  }, [analyticsPreferencesOpen]);
  function openAnalyticsPreferences() {
    analyticsPreferencesOpenedManually.current = true;
    setAnalyticsPreferencesOpen(true);
  }
  const closeAnalyticsPreferences = () => {
    setAnalyticsPreferencesOpen(false);
    if (analyticsPreferencesOpenedManually.current) {
      analyticsPreferencesTrigger.current?.focus({ preventScroll: true });
      analyticsPreferencesOpenedManually.current = false;
    }
  };
  function chooseAnalytics(choice: Exclude<AnalyticsConsent, null>) {
    if (!analyticsPreviewOnly) rememberAnalyticsConsent(choice);
    analytics.setConsent(choice === 'granted');
    setAnalyticsConsent(choice);
    closeAnalyticsPreferences();
  }
  useCaseStudyAnalytics(
    isCaseStudy ? (isFitness ? 'fitness' : isHealthcare ? 'healthcare' : isFintech ? 'fintech' : 'biopharma') : null,
    isDetailed ? 'in_detail' : 'overview',
    analyticsConsent === 'granted',
    !loading && pageTransition === 'idle' && !analyticsPreferencesOpen,
  );
  useLinkAnalytics();
  const [darkProjects, setDarkProjects] = useState<boolean[]>([]);
  const [navigationVisible, setNavigationVisible] = useState(true);
  const navigationInteraction = useRef({ hover: false, focus: false });
  const hideNavigationTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (normalizedPath === '/work/biopharma/in-detail') {
      window.history.replaceState(window.history.state, '', '/work/biopharma');
      setPath('/work/biopharma');
    }
  }, [normalizedPath]);

  function changeCaseView(detailed: boolean) {
    setIsDetailed(detailed);
    setCaseHeaderDark(true);
    setNavigationVisible(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function handleCaseTabKey(event: React.KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const detailed = event.key === 'End' ? true : event.key === 'Home' ? false : !isDetailed;
    changeCaseView(detailed);
    document.getElementById(detailed ? 'case-tab-detail' : 'case-tab-overview')?.focus({ preventScroll: true });
  }

  function scheduleNavigationHide() {
    clearTimeout(hideNavigationTimer.current);
    hideNavigationTimer.current = setTimeout(() => {
      if (!navigationInteraction.current.hover && !navigationInteraction.current.focus && window.scrollY > 0) setNavigationVisible(false);
    }, 2000);
  }

  useEffect(() => {
    let lastScrollY = window.scrollY;
    const onScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY <= 0 || currentScrollY < lastScrollY) setNavigationVisible(true);
      lastScrollY = currentScrollY;
      scheduleNavigationHide();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(hideNavigationTimer.current);
    };
  }, []);

  useEffect(() => {
    const onPopState = () => {
      transitionTimers.current.forEach(clearTimeout);
      transitionTimers.current = [];
      const destination = window.location.pathname;
      const changePage = () => {
        setLoading(false);
        setPath(destination);
        if (destination.replace(/\/$/, '') === '/work/healthcare' || destination.replace(/\/$/, '') === '/work/fitness') setIsDetailed(false);
        setNavigationVisible(true);
      };
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setPageTransition('idle');
        changePage();
        return;
      }
      setPageTransition('covering');
      transitionTimers.current.push(setTimeout(() => {
        changePage();
        setPageTransition('revealing');
        transitionTimers.current.push(setTimeout(() => {
          setPageTransition('idle');
          transitionTimers.current = [];
        }, 550));
      }, 550));
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      transitionTimers.current.forEach(clearTimeout);
    };
  }, []);

  function navigatePage(event: React.MouseEvent<HTMLAnchorElement>, destination: string) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (pageTransition !== 'idle') { event.preventDefault(); return; }
    event.preventDefault();
    const changePage = () => {
      window.history.pushState(null, '', destination);
      setLoading(false);
      setPath(destination);
      if (destination === '/work/biopharma' || destination === '/work/fintech' || destination === '/work/healthcare' || destination === '/work/fitness') setIsDetailed(false);
      setDarkBackground(false);
      setCaseHeaderDark(true);
      setNavigationVisible(true);
      window.scrollTo(0, 0);
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      changePage();
      return;
    }
    setPageTransition('covering');
    transitionTimers.current.push(setTimeout(() => {
      changePage();
      setPageTransition('revealing');
      transitionTimers.current.push(setTimeout(() => {
        setPageTransition('idle');
        transitionTimers.current = [];
      }, 550));
    }, 550));
  }

  useEffect(() => {
    let frame = 0;
    const updateBackground = () => {
      frame = 0;
      const about = document.getElementById('about');
      if (!about) return;
      const progress = Math.max(0, Math.min(1, (window.innerHeight - about.getBoundingClientRect().top) / window.innerHeight));
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const reveal = reducedMotion ? Number(progress > 0) : Math.min(1, progress / 0.5);
      document.documentElement.style.setProperty('--dark-reveal', String(reveal));
      setDarkBackground(reveal >= 0.5);
      // Match each title to the moving gradient, not the navigation's dark state.
      const darkEdge = window.innerHeight * (1.42 - 1.7 * reveal);
      const nextDarkProjects = Array.from(document.querySelectorAll('.project-info'), (info) => {
        const bounds = info.getBoundingClientRect();
        return bounds.top + bounds.height / 2 >= darkEdge;
      });
      setDarkProjects((previous) => nextDarkProjects.every((dark, index) => dark === previous[index]) && previous.length === nextDarkProjects.length ? previous : nextDarkProjects);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateBackground);
    };
    updateBackground();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      document.documentElement.style.removeProperty('--dark-reveal');
    };
  }, [isCaseStudy]);

  useEffect(() => {
    const seoPath = normalizedPath === '/work/biopharma/in-detail' ? '/work/biopharma' : normalizedPath || '/';
    const page = seo.pages[seoPath as keyof typeof seo.pages];
    if (!page) return;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `${seo.origin}${seoPath}`);
    document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  }, [normalizedPath]);

  useEffect(() => {
    if (!isCaseStudy) { document.title = 'Shreyan® — Product Designer'; return; }
    document.title = isFitness ? `Fitness Case Study${isDetailed ? ' In-detail' : ''} — Shreyan®` : isHealthcare ? `Healthcare Case Study${isDetailed ? ' In-detail' : ''} — Shreyan®` : isFintech ? `Fintech Case Study${isDetailed ? ' In-detail' : ''} — Shreyan®` : isDetailed ? 'Biopharma Case Study In-detail — Shreyan®' : 'Biopharma Case Study — Shreyan®';
    const updateHeader = () => {
      const heading = document.querySelector('.case-heading');
      const header = document.querySelector('.header-shell');
      if (heading && header) setCaseHeaderDark(heading.getBoundingClientRect().bottom > header.getBoundingClientRect().height / 2);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('resize', updateHeader);
    return () => {
      window.removeEventListener('scroll', updateHeader);
      window.removeEventListener('resize', updateHeader);
    };
  }, [isCaseStudy, isDetailed, isFintech, isHealthcare, isFitness]);

  function holdNavigation(type: 'hover' | 'focus') {
    navigationInteraction.current[type] = true;
    clearTimeout(hideNavigationTimer.current);
    setNavigationVisible(true);
  }

  function releaseNavigation(type: 'hover' | 'focus') {
    navigationInteraction.current[type] = false;
    scheduleNavigationHide();
  }

  function scrollToTop() {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
  }

  function scrollToAbout(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById('about');
    if (!target) return;
    event.preventDefault();
    const start = window.scrollY;
    const destination = target.getBoundingClientRect().top + start;
    const distance = destination - start;
    const focusTarget = () => target.focus({ preventScroll: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || distance === 0) {
      window.scrollTo(0, destination);
      focusTarget();
      return;
    }

    const duration = Math.min(1500, Math.max(650, Math.abs(distance) * 0.32));
    let frame = 0;
    let startTime: number | undefined;
    const cancelEvents = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const cleanup = () => cancelEvents.forEach(type => window.removeEventListener(type, cancel));
    const cancel = () => { window.cancelAnimationFrame(frame); cleanup(); };
    cancelEvents.forEach(type => window.addEventListener(type, cancel, { once: true, passive: true }));
    const step = (time: number) => {
      startTime ??= time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) frame = window.requestAnimationFrame(step);
      else { cleanup(); focusTarget(); }
    };
    frame = window.requestAnimationFrame(step);
  }

  return (
    <>
    <div className={`page${theme === 'dark' ? ' theme-dark' : ''}${darkBackground ? ' page-dark' : ''}${isCaseStudy ? ' case-page' : ''}${isCaseStudy && caseHeaderDark ? ' case-header-dark' : ''}${pageTransition !== 'idle' ? ' page-route-transition' : ''}`} inert={loading || undefined}>
      <header
        className={`header-shell${navigationVisible ? '' : ' header-shell-hidden'}`}
        onMouseEnter={() => holdNavigation('hover')}
        onMouseLeave={() => releaseNavigation('hover')}
        onFocus={() => holdNavigation('focus')}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) releaseNavigation('focus'); }}
      >
        <div className="header wrap">
        {isCaseStudy ? <a className="brand case-home" href="/" onClick={(event) => navigatePage(event, "/")} aria-label="Shreyan, home">Shreyan®</a> : <button type="button" className="brand home-top" onClick={scrollToTop} aria-label="Shreyan, scroll to top">Shreyan®</button>}
        {isCaseStudy && <div className="case-view-switch" role="tablist" aria-label="Case study view" onKeyDown={handleCaseTabKey}>
          <button type="button" id="case-tab-overview" role="tab" aria-selected={!isDetailed} aria-controls="case-study-panel" tabIndex={isDetailed ? -1 : 0} className={!isDetailed ? 'case-view-current' : undefined} onClick={() => changeCaseView(false)}>Overview</button>
          <button type="button" id="case-tab-detail" role="tab" aria-selected={isDetailed} aria-controls="case-study-panel" tabIndex={isDetailed ? 0 : -1} className={isDetailed ? 'case-view-current' : undefined} onClick={() => changeCaseView(true)}>In-detail</button>
        </div>}
        <nav aria-label="Main navigation" className="navigation">
          {!isCaseStudy && <a href="#about" onClick={scrollToAbout}>About me</a>}
          <button className="theme-toggle" type="button" aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 15.4A8.5 8.5 0 0 1 8.6 4 8.5 8.5 0 1 0 20 15.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg> : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42M6.35 17.65l-1.42 1.42" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>}
          </button>
          <a className="contact" href="mailto:shreyanux@gmail.com" aria-label="Get in touch by email"><span className="contact-label">Get in touch</span><span className="contact-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none"><path d="M7 17 17 7M7 7h10v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></span><svg className="contact-email-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" /><path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
        </nav>
        </div>
      </header>
      {isFitness ? <FitnessCaseStudy detailed={isDetailed} onChangeView={changeCaseView} /> : isHealthcare ? <HealthcareCaseStudy detailed={isDetailed} onChangeView={changeCaseView} /> : isFintech ? <FintechCaseStudy detailed={isDetailed} onChangeView={changeCaseView} /> : isCaseStudy ? <CaseStudy detailed={isDetailed} onChangeView={changeCaseView} /> :
      <main className="wrap">
        <HomeIntro loading={loading} />
        <section className="projects" aria-label="Selected projects">
          {projects.map((project, index) => (
            <article className={`project project-${index + 1}${darkProjects[index] ? ' project-on-dark' : ''}`} key={project.image}>
              {index < 4 ? (
                <a className="project-link" href={['/work/biopharma', '/work/fintech', '/work/healthcare', '/work/fitness'][index]} onClick={(event) => navigatePage(event, ['/work/biopharma', '/work/fintech', '/work/healthcare', '/work/fitness'][index])}>
                  <div className="project-image"><img src={`/assets/${project.image}`} srcSet={projectImageSrcSet(project.image)} sizes={projectImageSizes} alt="" /></div>
                  <div className="project-info"><h2>{project.title}</h2><p>{project.description}</p></div>
                </a>
              ) : <>
                <div className="project-image project-image-upcoming"><img src={`/assets/${project.image}`} srcSet={projectImageSrcSet(project.image)} sizes={projectImageSizes} alt="" /><span className="project-upcoming-label">Case study coming soon</span></div>
                <div className="project-info"><h2>{project.title}</h2><p>{project.description}</p></div>
              </>}
            </article>
          ))}
        </section>
        <section className="about" id="about" aria-labelledby="about-title" tabIndex={-1}>
          <div className="about-main">
            <div className="about-copy">
              <h2 id="about-title">About</h2>
              <div className="about-description">
                <p>I'm a Product Designer with over 5 years of experience working with global brands, turning complex challenges into intuitive, meaningful digital products.</p>
                <p>With a background in Communication Design and User Experience Design, I bring together research, strategy and visual craft to create experiences that work for both people and businesses. My approach is shaped by curiosity, systems thinking and a creative background in photography, cinematography and music - always looking beyond the obvious to design with purpose.</p>
              </div>
            </div>
            <div className="about-portrait"><img src="/assets/portrait.webp" alt="Shreyan smiling outdoors" /></div>
          </div>
          <div className="clients" role="region" aria-label="Clients" tabIndex={0}>
            <div className="client-track">
              {[0, 1].map((copy) => (
              <ul className="client-list" key={copy} aria-hidden={copy === 1 ? true : undefined}>
              <li className="client client-adobe"><div><img src="/assets/logo-adobe.webp" alt="Adobe" /></div></li>
              <li className="client client-walmart"><div><img src="/assets/logo-walmart.webp" alt="Walmart" /></div></li>
              <li className="client client-astrazeneca"><div><img src="/assets/logo-astrazeneca.webp" alt="AstraZeneca" /></div></li>
              <li className="client client-darden"><div><img src="/assets/logo-darden.webp" alt="Darden" /></div></li>
              <li className="client client-gilead"><div><img src="/assets/logo-gilead.svg" alt="Gilead" /></div></li>
              <li className="client client-vidal"><div><img src="/assets/logo-vidal.webp" alt="Vidal Health" /></div></li>
              <li className="client client-ajio"><div><img src="/assets/logo-ajio.svg" alt="AJIO" /></div></li>
              <li className="client client-nfc"><div><img src="/assets/logo-nfc.webp" alt="NFC" /></div></li>
              <li className="client client-isic"><div><img src="/assets/logo-isic.webp" alt="ISIC" /></div></li>
              <li className="client client-miheso"><div><img src="/assets/logo-miheso.webp" alt="Miheso" /></div></li>
              </ul>
              ))}
            </div>
          </div>
        </section>
        <section className="experience" aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          <ul className="experience-list">
            {experience.map((item, index) => (
              <li className="experience-row" key={`${item.company}-${item.dates}`}>
                <span className="experience-company">{item.company}</span>
                <span className="experience-role">{item.role}</span>
                <span className="experience-dates">{item.dates}</span>
                {index < experience.length - 1 && <div className="experience-divider" aria-hidden="true" />}
              </li>
            ))}
          </ul>
        </section>
      </main>}
      {isCaseStudy && <section className="next-project wrap" aria-labelledby="next-project-label">
        <div className="challenge-rule" aria-hidden="true" />
        <a className="next-project-link" href={nextProjectPath} onClick={event => navigatePage(event, nextProjectPath)}>
          <div className="next-project-copy">
            <p id="next-project-label" className="next-project-label">Next project</p>
            <h2>{nextProject.title}</h2>
            <span className="next-project-action">View case study <span aria-hidden="true">→</span></span>
          </div>
          <div className="next-project-image"><img src={`/assets/${nextProject.image}`} srcSet={projectImageSrcSet(nextProject.image)} sizes="(max-width: 600px) calc(100vw - 40px), 411px" alt="" loading="lazy" /></div>
        </a>
      </section>}
      <footer className="footer">
        <div className="wrap footer-content">
          <h2 aria-label="Let’s design incredible work together">Let’s <span className="footer-rotator" aria-hidden="true"><span>design</span><span>shape</span><span>elevate</span></span><br /><span className="footer-secondary">incredible work together</span></h2>
          <div className="footer-social">
            <p>Explore more</p>
            <div className="footer-icons">
              <a href="https://www.linkedin.com/in/shreyan-akash-das-a46a251ba/"><img src="/assets/linkedin.svg" alt="LinkedIn" /></a>
              <a href="https://www.behance.net/shreyandas1"><img src="/assets/behance.svg" alt="Behance" /></a>
            </div>
          </div>
          <p className="footer-copyright">© 2026 Shreyan Akash Das. All rights reserved. Designed and coded by me.</p>
          {analyticsPreferencesAvailable && <button className="footer-analytics-preferences" type="button" ref={analyticsPreferencesTrigger} onClick={openAnalyticsPreferences}>Privacy &amp; analytics settings</button>}
        </div>
      </footer>
      {!isCaseStudy && !loading && <MysteryBox />}
      {analyticsPreferencesAvailable && analyticsPreferencesOpen && !loading && <AnalyticsPreferences choice={analyticsConsent} onChoose={chooseAnalytics} onClose={closeAnalyticsPreferences} isHome={!isCaseStudy} previewOnly={analyticsPreviewOnly} />}
    </div>
    {loading && <LoadingScreen onComplete={finishLoading} />}
    <div className={`page-transition page-transition-${pageTransition}`} aria-hidden="true" />
    <Analytics route={normalizedPath || '/'} path={normalizedPath || '/'} />
    </>
  );
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
