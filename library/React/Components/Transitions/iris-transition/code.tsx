import { useCallback, useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type IrisBorderStyle =
  | "none"
  | "violet-glow"
  | "double-retro"
  | "gold-arcade"
  | "dashed-rifling"
  | "soft-rim-glow"
  | "spotlight-edge"
  | "hairline-subtle";

export type PianoMotif = "descending" | "ascending";

export interface IrisTransitionProps {
  /** Screen coordinates of the target button/link center */
  origin: { x: number; y: number } | null;
  /** Called when the iris has fully closed to black */
  onComplete: () => void;
  /** Whether to play the subtle Web Audio felt-piano iris-out motif */
  playPianoSfx?: boolean;
  /** Direction/character of the piano motif */
  pianoMotif?: PianoMotif;
  /** Optional border style around the closing iris aperture */
  borderStyle?: IrisBorderStyle;
}

export interface IrisLinkProps {
  href: string;
  className?: string;
  ariaLabel?: string;
  title?: string;
  playPianoSfx?: boolean;
  pianoMotif?: PianoMotif;
  borderStyle?: IrisBorderStyle;
  /** Optional callback fired right before navigating (e.g. to set sessionStorage flags) */
  onBeforeNavigate?: () => void;
  children: ReactNode;
}

let sharedAudioCtx: AudioContext | null = null;

function getOrCreateAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/** Call synchronously inside a user click handler to unlock Web Audio. */
export function unlockIrisAudio(): void {
  try {
    getOrCreateAudioCtx();
  } catch {
    // Ignore audio errors
  }
}

/**
 * Synthesizes a subtle felt-piano motif timed to the two-beat iris-out transition.
 */
export function playPianoIrisOut(volume = 0.35, motif: PianoMotif = "descending"): void {
  if (volume <= 0) return;
  try {
    const ctx = getOrCreateAudioCtx();
    if (!ctx) return;

    const scheduleNotes = () => {
      const now = ctx.currentTime;
      const notes =
        motif === "ascending"
          ? [
              { freq: 261.63, delay: 0.02, dur: 0.45, gain: 0.62 },
              { freq: 392.0, delay: 0.26, dur: 0.48, gain: 0.58 },
              { freq: 659.25, delay: 0.56, dur: 0.72, gain: 0.58 },
            ]
          : [
              { freq: 659.25, delay: 0.02, dur: 0.48, gain: 0.58 },
              { freq: 523.25, delay: 0.28, dur: 0.52, gain: 0.55 },
              { freq: 392.0, delay: 0.62, dur: 0.72, gain: 0.62 },
            ];

      notes.forEach(({ freq, delay, dur, gain }) => {
        const start = now + delay;
        const oscMain = ctx.createOscillator();
        const oscHarm = ctx.createOscillator();
        const noteGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        oscMain.type = "sine";
        oscMain.frequency.setValueAtTime(freq, start);

        oscHarm.type = "triangle";
        oscHarm.frequency.setValueAtTime(freq * 2, start);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2400, start);
        filter.frequency.exponentialRampToValueAtTime(750, start + dur);

        const peak = Math.max(0.001, gain * volume);
        noteGain.gain.setValueAtTime(0.0001, start);
        noteGain.gain.linearRampToValueAtTime(peak, start + 0.018);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

        const harmGain = ctx.createGain();
        harmGain.gain.setValueAtTime(0.18, start);

        oscMain.connect(filter);
        oscHarm.connect(harmGain);
        harmGain.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(ctx.destination);

        oscMain.start(start);
        oscHarm.start(start);
        oscMain.stop(start + dur + 0.02);
        oscHarm.stop(start + dur + 0.02);
      });
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(scheduleNotes).catch(() => {});
    } else {
      scheduleNotes();
    }
  } catch {
    // Ignore audio errors
  }
}

/**
 * Fullscreen pure-black circular iris-in transition.
 */
export function IrisTransition({
  origin,
  onComplete,
  playPianoSfx = false,
  borderStyle = "none",
}: IrisTransitionProps) {
  const uid = useId().replace(/:/g, "");
  const maskId = `ds-iris-mask-${uid}`;
  const glowId = `ds-iris-glow-${uid}`;
  const spotId = `ds-iris-spot-${uid}`;
  const [phase, setPhase] = useState<"init" | "dip" | "closing" | "closed">("init");

  useEffect(() => {
    if (!origin) {
      setPhase("init");
      return;
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    setPhase("init");
    const timers: ReturnType<typeof setTimeout>[] = [];

    if (playPianoSfx) {
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setPhase("dip"));
      });
      timers.push(setTimeout(() => setPhase("closing"), 620));
      timers.push(
        setTimeout(() => {
          setPhase("closed");
          onComplete();
        }, 1250)
      );
      return () => {
        cancelAnimationFrame(raf);
        timers.forEach(clearTimeout);
      };
    }

    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPhase("closing"));
    });
    timers.push(
      setTimeout(() => {
        setPhase("closed");
        onComplete();
      }, 620)
    );

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [origin, onComplete, playPianoSfx]);

  if (!origin || typeof document === "undefined") return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const maxRadius = Math.ceil(
    Math.hypot(Math.max(origin.x, vw - origin.x), Math.max(origin.y, vh - origin.y))
  );

  const currentRadius = phase === "init" ? maxRadius : phase === "dip" ? 42 : 0;
  const activeDuration = playPianoSfx ? (phase === "dip" ? 420 : 480) : 580;
  const activeEasing =
    phase === "dip"
      ? "cubic-bezier(0.22, 1, 0.36, 1)"
      : "cubic-bezier(0.7, 0, 0.25, 1)";

  return createPortal(
    <div aria-hidden="true" className="fixed inset-0 z-[99999] pointer-events-none overflow-hidden">
      <svg width={vw} height={vh} viewBox={`0 0 ${vw} ${vh}`} className="w-full h-full block">
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width={vw} height={vh} fill="white" />
            <circle
              cx={origin.x}
              cy={origin.y}
              r={currentRadius}
              fill="black"
              style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
            />
          </mask>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="blur" />
          </filter>
          <radialGradient id={spotId} cx="50%" cy="50%" r="50%">
            <stop offset="82%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="96%" stopColor="#FFFFFF" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.16" />
          </radialGradient>
        </defs>

        <rect x="0" y="0" width={vw} height={vh} fill="#000000" mask={`url(#${maskId})`} />

        {borderStyle === "violet-glow" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={4}
            strokeOpacity={0.75}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
        {borderStyle === "double-retro" && (
          <>
            <circle
              cx={origin.x}
              cy={origin.y}
              r={currentRadius}
              fill="none"
              stroke="#F5F1E8"
              strokeWidth={3}
              strokeOpacity={0.8}
              style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
            />
            <circle
              cx={origin.x}
              cy={origin.y}
              r={currentRadius + 8}
              fill="none"
              stroke="#8B5CF6"
              strokeWidth={2}
              strokeOpacity={0.6}
              style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
            />
          </>
        )}
        {borderStyle === "gold-arcade" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill="none"
            stroke="#F59E0B"
            strokeWidth={4}
            strokeOpacity={0.85}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
        {borderStyle === "dashed-rifling" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={3}
            strokeDasharray="14 10"
            strokeOpacity={0.7}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
        {borderStyle === "soft-rim-glow" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={6}
            strokeOpacity={0.45}
            filter={`url(#${glowId})`}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
        {borderStyle === "spotlight-edge" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill={`url(#${spotId})`}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
        {borderStyle === "hairline-subtle" && (
          <circle
            cx={origin.x}
            cy={origin.y}
            r={currentRadius}
            fill="none"
            stroke="#F5F1E8"
            strokeWidth={1}
            strokeOpacity={0.28}
            style={{ transition: `r ${activeDuration}ms ${activeEasing}` }}
          />
        )}
      </svg>
    </div>,
    document.body
  );
}

/**
 * Anchor link that triggers an iris-out transition centered on the clicked element before navigating.
 */
export function IrisLink({
  href,
  className = "",
  ariaLabel,
  title,
  playPianoSfx = false,
  pianoMotif = "descending",
  borderStyle = "none",
  onBeforeNavigate,
  children,
}: IrisLinkProps) {
  const [irisOrigin, setIrisOrigin] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIrisOrigin(null);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  const handleComplete = useCallback(() => {
    onBeforeNavigate?.();
    window.location.href = href;
  }, [href, onBeforeNavigate]);

  return (
    <>
      <a
        href={href}
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          if (playPianoSfx) {
            playPianoIrisOut(0.35, pianoMotif);
          }
          const rect = e.currentTarget.getBoundingClientRect();
          setIrisOrigin({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
          });
        }}
        aria-label={ariaLabel}
        title={title}
        className={`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] ${className}`}
      >
        {children}
      </a>
      <IrisTransition
        origin={irisOrigin}
        onComplete={handleComplete}
        playPianoSfx={playPianoSfx}
        pianoMotif={pianoMotif}
        borderStyle={borderStyle}
      />
    </>
  );
}

export default IrisTransition;
