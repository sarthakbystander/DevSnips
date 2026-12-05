import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

export type WallBorderStyle =
  | "none"
  | "pixel-brick"
  | "neon-violet"
  | "retro-bevel"
  | "cracked-stone";

export interface WallDestructOverlayProps {
  /** Controls whether the wall transition is active */
  active: boolean;
  /** "fill" builds the wall bottom-to-top; "destruct" collapses it */
  mode?: "fill" | "destruct";
  /** Visual style for each brick */
  borderStyle?: WallBorderStyle;
  /** Total transition duration in seconds */
  durationSeconds?: number;
  /** Custom brick color palette (defaults to 32-bit red brick shades) */
  palette?: string[];
  /** Play built-in Web Audio synthesized brick SFX when sfxUrls are not provided */
  playSfx?: boolean;
  /** Optional sound effect URLs for fill/destruct (overrides synthesized SFX) */
  sfxUrls?: { fill?: string; destruct?: string };
  /** Volume from 0 to 1 */
  sfxVolume?: number;
  /** Fired when the wall animation finishes */
  onComplete?: () => void;
}

interface WallBlock {
  id: number;
  col: number;
  row: number;
  delay: number;
  duration: number;
  fallY: number;
  fallX: number;
  rot: number;
  shade: string;
}

const DEFAULT_PALETTE = ["#8B261D", "#A43025", "#B83B2E", "#741E17", "#962B21"];
const TARGET_BRICK_W = 72;
const TARGET_BRICK_H = 36;

let sharedWallAudioCtx: AudioContext | null = null;

function getOrCreateWallAudioCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedWallAudioCtx || sharedWallAudioCtx.state === "closed") {
    sharedWallAudioCtx = new AudioCtx();
  }
  if (sharedWallAudioCtx.state === "suspended") {
    sharedWallAudioCtx.resume().catch(() => {});
  }
  return sharedWallAudioCtx;
}

/** Call synchronously inside a user click handler to unlock Web Audio. */
export function unlockWallAudio(): void {
  try {
    getOrCreateWallAudioCtx();
  } catch {
    // Ignore audio errors
  }
}

/** Synthesizes staggered brick thuds (fill) or crumbling collapse (destruct) via Web Audio. */
export function playBrickSfx(mode: "fill" | "destruct", volume = 0.6, durationSeconds = 1.2): void {
  if (volume <= 0 || typeof window === "undefined") return;
  try {
    const ctx = getOrCreateWallAudioCtx();
    if (!ctx) return;

    const schedule = () => {
      const now = ctx.currentTime;
      const totalSpan = Math.max(0.25, Math.min(1.6, durationSeconds * 0.72));
      const hitCount = mode === "fill" ? 10 : 12;

      // Pre-build a short noise buffer for gritty stone/brick texture
      const noiseLen = Math.floor(ctx.sampleRate * 0.09);
      const noiseBuffer = ctx.createBuffer(1, noiseLen, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.35));
      }

      for (let i = 0; i < hitCount; i++) {
        const progress = i / (hitCount - 1);
        const start = now + progress * totalSpan * 0.75 + (i % 2) * 0.012;

        // Low-end brick thud
        const osc = ctx.createOscillator();
        const thudGain = ctx.createGain();
        osc.type = mode === "fill" ? "triangle" : "sine";
        const baseFreq = mode === "fill" ? 95 + progress * 55 : 130 - progress * 55;
        osc.frequency.setValueAtTime(baseFreq, start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(38, baseFreq * 0.48), start + 0.075);

        const peak = Math.max(0.001, volume * (mode === "fill" ? 0.24 : 0.28) * (1 - progress * 0.25));
        thudGain.gain.setValueAtTime(0.0001, start);
        thudGain.gain.linearRampToValueAtTime(peak, start + 0.006);
        thudGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.085);

        osc.connect(thudGain);
        thudGain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.095);

        // Gritty stone click/clatter
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(mode === "fill" ? 900 + i * 70 : 1200 - i * 65, start);
        filter.Q.setValueAtTime(1.4, start);

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(Math.max(0.001, volume * (mode === "fill" ? 0.14 : 0.22)), start);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(ctx.destination);
        noise.start(start);
        noise.stop(start + 0.09);
      }
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(schedule).catch(() => {});
    } else {
      schedule();
    }
  } catch {
    // Ignore audio errors
  }
}

function getBlockBorderCss(
  borderStyle: WallBorderStyle,
  row: number,
  col: number
): CSSProperties {
  switch (borderStyle) {
    case "pixel-brick":
      return {
        borderTop: "2px solid rgba(255, 195, 175, 0.28)",
        borderLeft: "2px solid rgba(255, 185, 165, 0.2)",
        borderRight: "2px solid rgba(35, 6, 4, 0.85)",
        borderBottom: "2px solid rgba(25, 4, 3, 0.92)",
      };
    case "neon-violet":
      return {
        border: "1px solid rgba(139, 92, 246, 0.45)",
        boxShadow: "inset 0 0 8px rgba(139, 92, 246, 0.18)",
      };
    case "retro-bevel":
      return {
        borderTop: "2px solid rgba(255, 255, 255, 0.16)",
        borderLeft: "2px solid rgba(255, 255, 255, 0.12)",
        borderRight: "2px solid rgba(0, 0, 0, 0.85)",
        borderBottom: "2px solid rgba(0, 0, 0, 0.9)",
      };
    case "cracked-stone":
      return {
        border:
          (row + col) % 2 === 0
            ? "1px dashed rgba(245, 241, 232, 0.16)"
            : "1px solid rgba(138, 136, 130, 0.14)",
      };
    case "none":
    default:
      return { border: "none" };
  }
}

export function WallDestructOverlay({
  active,
  mode = "destruct",
  borderStyle = "pixel-brick",
  durationSeconds = 1.5,
  palette = DEFAULT_PALETTE,
  playSfx = true,
  sfxUrls,
  sfxVolume = 0.6,
  onComplete,
}: WallDestructOverlayProps) {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [grid, setGrid] = useState<{ cols: number; rows: number }>(() => {
    if (typeof window === "undefined") return { cols: 6, rows: 16 };
    return {
      cols: Math.max(4, Math.round(window.innerWidth / TARGET_BRICK_W)),
      rows: Math.max(8, Math.round(window.innerHeight / TARGET_BRICK_H)),
    };
  });

  const totalMs = Math.max(150, Math.min(10000, Math.round(durationSeconds * 1000)));

  useEffect(() => {
    const updateGrid = () => {
      setGrid({
        cols: Math.max(4, Math.round(window.innerWidth / TARGET_BRICK_W)),
        rows: Math.max(8, Math.round(window.innerHeight / TARGET_BRICK_H)),
      });
    };
    updateGrid();
    window.addEventListener("resize", updateGrid);
    return () => window.removeEventListener("resize", updateGrid);
  }, []);

  useEffect(() => {
    if (!active) {
      setPhase("idle");
      return;
    }

    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPhase("done");
      onComplete?.();
      return;
    }

    const sfxUrl = mode === "fill" ? sfxUrls?.fill : sfxUrls?.destruct;
    if (sfxUrl && typeof window !== "undefined") {
      try {
        const audio = new Audio(sfxUrl);
        audio.volume = Math.max(0, Math.min(1, sfxVolume));
        audio.play().catch(() => {});
      } catch {
        // Ignore audio errors
      }
    } else if (playSfx) {
      playBrickSfx(mode, sfxVolume, durationSeconds);
    }

    setPhase("idle");
    const startTimer = setTimeout(() => {
      requestAnimationFrame(() => setPhase("running"));
    }, 30);

    const doneTimer = setTimeout(() => {
      setPhase("done");
      onComplete?.();
    }, totalMs + 30);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(doneTimer);
    };
  }, [active, mode, playSfx, sfxUrls?.fill, sfxUrls?.destruct, sfxVolume, durationSeconds, totalMs, onComplete]);

  const { cols, rows } = grid;

  const blocks = useMemo<WallBlock[]>(() => {
    const shades = palette.length > 0 ? palette : DEFAULT_PALETTE;
    const list: WallBlock[] = [];
    const scale = totalMs / 1000;

    for (let r = 0; r < rows; r++) {
      const rowCols = r % 2 === 1 ? cols + 1 : cols;
      for (let c = 0; c < rowCols; c++) {
        const rowFromBottom = rows - 1 - r;
        const hash = ((r * 31 + c * 17) % 100) / 100;
        const hash2 = ((r * 13 + c * 29) % 100) / 100;
        const delay = Math.round(((rowFromBottom / rows) * 340 + hash * 60) * scale);
        const maxDur = Math.max(120, totalMs - delay);
        const duration = Math.round(Math.min(maxDur, (300 + hash2 * 280) * scale));
        const fallY = mode === "fill" ? -115 : 115;
        const fallX = Math.round((hash - 0.5) * 24);
        const rot = Math.round((hash2 - 0.5) * 20);
        list.push({
          id: r * (cols + 1) + c,
          col: c,
          row: r,
          delay,
          duration,
          fallY,
          fallX,
          rot,
          shade: shades[(r * 3 + c * 5) % shades.length],
        });
      }
    }
    return list;
  }, [totalMs, mode, cols, rows, palette]);

  if (!active || (mode === "destruct" && phase === "done") || typeof document === "undefined") {
    return null;
  }

  const isRunning = phase === "running" || (mode === "fill" && phase === "done");

  return createPortal(
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[99999] pointer-events-auto select-none overflow-hidden"
    >
      {blocks.map((b) => {
        const atTarget = mode === "fill" ? isRunning : !isRunning;
        const offsetPct = b.row % 2 === 1 ? -(50 / cols) : 0;
        return (
          <div
            key={b.id}
            style={{
              position: "absolute",
              left: `${(b.col / cols) * 100 + offsetPct}%`,
              top: `${(b.row / rows) * 100}%`,
              width: `${100 / cols + 0.25}%`,
              height: `${100 / rows + 0.25}%`,
              backgroundColor: b.shade,
              boxSizing: "border-box",
              willChange: "transform, opacity",
              ...getBlockBorderCss(borderStyle, b.row, b.col),
              opacity: atTarget ? 1 : 0,
              transform: atTarget
                ? "translate3d(0px, 0px, 0) rotate(0deg)"
                : `translate3d(${b.fallX}px, ${b.fallY}vh, 0) rotate(${b.rot}deg)`,
              transition:
                mode === "fill"
                  ? `transform ${b.duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${b.delay}ms, opacity ${Math.round(b.duration * 0.35)}ms ease-in ${b.delay}ms`
                  : `transform ${b.duration}ms cubic-bezier(0.55, 0.05, 0.9, 0.35) ${b.delay}ms, opacity ${Math.round(b.duration * 0.45)}ms ease-out ${b.delay + Math.round(b.duration * 0.55)}ms`,
            }}
          />
        );
      })}
    </div>,
    document.body
  );
}

export default WallDestructOverlay;
