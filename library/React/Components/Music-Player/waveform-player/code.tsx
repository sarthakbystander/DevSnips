import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export interface WaveformTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  /** Optional custom hex color for the track */
  color?: string;
}

export interface WaveformPlayerProps {
  tracks: WaveformTrack[];
  /** Initial volume from 0 to 1 (defaults to 0.65) */
  initialVolume?: number;
  /** Optional custom accent hex color (defaults to "#E87996") */
  accentColor?: string;
  /** Start with the popover open */
  defaultOpen?: boolean;
  /** Popover horizontal alignment relative to trigger on sm+ screens */
  popoverAlign?: "left" | "right";
  /** Optional custom className for the wrapper */
  className?: string;
}

const BAR_HEIGHTS = [
  24, 42, 30, 62, 48, 76, 36, 56, 86, 44, 68, 92, 52, 34, 72, 60, 40, 82, 54, 46, 88,
  38, 66, 94, 50, 74, 32, 64, 78, 42, 58, 84, 48, 36, 70, 52, 44, 62, 34, 48, 38, 26,
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function Equalizer({ active, color }: { active: boolean; color: string }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3.5" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className={`w-[2.5px] rounded-full transition-all duration-300 motion-reduce:transition-none ${
            active ? "animate-pulse motion-reduce:animate-none" : "opacity-60"
          }`}
          style={{
            backgroundColor: color,
            height: active ? `${[60, 100, 45][bar]}%` : `${[45, 75, 40][bar]}%`,
            animationDelay: `${bar * 130}ms`,
          }}
        />
      ))}
    </span>
  );
}

export function WaveformPlayer({
  tracks,
  initialVolume = 0.65,
  accentColor = "#E87996",
  defaultOpen = false,
  popoverAlign = "right",
  className = "",
}: WaveformPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(Math.max(0, Math.min(1, initialVolume)));
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [pickedColor, setPickedColor] = useState(accentColor);

  useEffect(() => {
    setPickedColor(accentColor);
  }, [accentColor]);

  const track = tracks[currentIndex];
  const activeAccent = pickedColor || track?.color || "#E87996";

  const selectIndex = useCallback(
    (nextIndex: number, autoPlay = true) => {
      if (tracks.length === 0) return;
      const wrapped = ((nextIndex % tracks.length) + tracks.length) % tracks.length;
      setCurrentIndex(wrapped);
      setCurrentTime(0);
      setIsPlaying(autoPlay);
    },
    [tracks.length]
  );

  const handleNext = useCallback(() => {
    if (tracks.length <= 1) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        if (isPlaying) void audioRef.current.play().catch(() => {});
      }
      return;
    }
    if (shuffle) {
      let rand = Math.floor(Math.random() * tracks.length);
      if (rand === currentIndex) rand = (currentIndex + 1) % tracks.length;
      selectIndex(rand, true);
      return;
    }
    selectIndex(currentIndex + 1, true);
  }, [tracks.length, shuffle, currentIndex, selectIndex, isPlaying]);

  const handlePrev = useCallback(() => {
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      return;
    }
    selectIndex(currentIndex - 1, true);
  }, [currentIndex, currentTime, selectIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track) return;
    audio.volume = isMuted ? 0 : volume;
    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isPlaying, isMuted, volume, track]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [isOpen]);

  const seekTo = (nextSeconds: number) => {
    if (!audioRef.current || duration <= 0) return;
    const clamped = Math.max(0, Math.min(duration, nextSeconds));
    audioRef.current.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const activeBarsCount = useMemo(
    () => Math.round(progressRatio * BAR_HEIGHTS.length),
    [progressRatio]
  );

  const alignClass = popoverAlign === "left" ? "sm:left-0 sm:right-auto" : "sm:right-0 sm:left-auto";

  return (
    <div ref={containerRef} className={`relative inline-flex items-center ${className}`}>
      {track && (
        <audio
          ref={audioRef}
          src={track.src}
          preload="metadata"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onEnded={() => {
            if (repeat && audioRef.current) {
              audioRef.current.currentTime = 0;
              void audioRef.current.play().catch(() => {});
            } else {
              handleNext();
            }
          }}
        />
      )}

      {/* Compact Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={track ? `Waveform player: ${track.title}` : "Waveform player"}
        className="inline-flex items-center gap-2 h-10 px-3 rounded-xl border border-[var(--ds-color-border,#2A2A2E)] bg-[var(--ds-color-surface,#141416)] hover:bg-[var(--ds-color-surface-hover,#1C1C20)] text-[var(--ds-color-foreground,#F5F1E8)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
      >
        <svg className="w-4 h-4 shrink-0 opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
        <Equalizer active={isPlaying && !isMuted} color={activeAccent} />
      </button>

      {/* Waveform Card Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Waveform Music Player"
          className={`fixed inset-x-3 top-20 sm:inset-x-auto sm:top-full sm:mt-2 sm:absolute ${alignClass} z-50 sm:w-[340px] sm:max-w-[calc(100vw-2rem)] rounded-3xl border border-[var(--ds-color-border,#2A2A2E)] bg-[var(--ds-color-surface,#151315)] p-4 text-[var(--ds-color-foreground,#F5F1E8)] shadow-2xl`}
        >
          {/* Gradient Hero Artwork Card */}
          <div
            className="relative h-36 rounded-2xl border border-[var(--ds-color-border,rgba(255,255,255,0.08))] overflow-hidden p-4 flex flex-col justify-end"
            style={{
              background: `linear-gradient(155deg, ${activeAccent}44 0%, ${activeAccent}1A 52%, var(--ds-color-surface-subtle, #141416) 100%)`,
            }}
          >
            {/* Decorative Orb */}
            <div
              className="absolute -top-3 right-16 w-16 h-16 rounded-full opacity-75 pointer-events-none"
              style={{ backgroundColor: activeAccent }}
              aria-hidden="true"
            />
            {/* Top-right Controls: Equalizer Badge + Minimize Button */}
            <div className="absolute top-3 right-3 flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-full bg-[var(--ds-color-surface,#141416)]/80 backdrop-blur-sm border border-[var(--ds-color-border,rgba(255,255,255,0.12))] flex items-center justify-center">
                <Equalizer active={isPlaying && !isMuted} color={activeAccent} />
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize player"
                title="Minimize"
                className="w-7 h-7 rounded-full bg-[var(--ds-color-surface,#141416)]/80 backdrop-blur-sm border border-[var(--ds-color-border,rgba(255,255,255,0.12))] flex items-center justify-center text-[var(--ds-color-foreground,#F5F1E8)] hover:bg-[var(--ds-color-surface-hover,#1F1F23)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>

            <p className="relative text-base font-bold tracking-tight text-[var(--ds-color-foreground,#FFFFFF)] truncate">
              {track?.title ?? "No track"}
            </p>
            <p className="relative text-xs text-[var(--ds-color-muted-foreground,rgba(255,255,255,0.75))] truncate">
              {track?.artist ?? "—"}
            </p>
          </div>

          {/* Interactive Waveform Scrubber */}
          <div className="mt-4">
            <div
              role="slider"
              aria-label="Seek track"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration)}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onClick={(e) => {
                if (!audioRef.current || duration <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                seekTo(ratio * duration);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  seekTo(currentTime + 5);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  seekTo(currentTime - 5);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  seekTo(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  seekTo(duration);
                }
              }}
              className="h-10 w-full flex items-center justify-between gap-[2px] cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] rounded-md"
            >
              {BAR_HEIGHTS.map((h, idx) => {
                const played = idx < activeBarsCount;
                return (
                  <span
                    key={idx}
                    className="flex-1 rounded-full transition-colors duration-150 motion-reduce:transition-none"
                    style={{
                      height: `${Math.round((h / 100) * 34)}px`,
                      backgroundColor: played
                        ? activeAccent
                        : "var(--ds-color-border-strong, rgba(161, 161, 170, 0.35))",
                    }}
                  />
                );
              })}
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-[var(--ds-color-muted-foreground,#A3A3A3)] tabular-nums font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="mt-3 flex items-center justify-between px-1">
            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={() => setShuffle((s) => !s)}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.08))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
                style={{ color: shuffle ? activeAccent : "var(--ds-color-muted-foreground, #A3A3A3)" }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
                </svg>
              </button>
              {shuffle && (
                <span
                  className="w-1 h-1 rounded-full -mt-1"
                  style={{ backgroundColor: activeAccent }}
                  aria-hidden="true"
                />
              )}
            </div>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous track"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.08))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M19 20 9 12l10-8v16Z" />
                <path d="M5 19V5" />
              </svg>
            </button>

            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="w-12 h-12 rounded-full flex items-center justify-center bg-[var(--ds-color-primary,#F5EFE6)] text-[var(--ds-color-primary-foreground,#141416)] shadow-lg transition-transform motion-reduce:transition-none active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
            >
              {isPlaying ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg className="w-5 h-5 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next track"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.08))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="m5 4 10 8-10 8V4Z" />
                <path d="M19 5v14" />
              </svg>
            </button>

            <div className="relative flex flex-col items-center">
              <button
                type="button"
                onClick={() => setRepeat((r) => !r)}
                aria-label="Toggle repeat"
                aria-pressed={repeat}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.08))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
                style={{ color: repeat ? activeAccent : "var(--ds-color-muted-foreground, #A3A3A3)" }}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m17 2 4 4-4 4" />
                  <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
                  <path d="m7 22-4-4 4-4" />
                  <path d="M21 13v1a4 4 0 0 1-4 4H3" />
                </svg>
              </button>
              {repeat && (
                <span
                  className="w-1 h-1 rounded-full -mt-1"
                  style={{ backgroundColor: activeAccent }}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>

          {/* Bottom Bar: Color Wheel + Volume + Playlist Pill */}
          <div className="mt-4 pt-3 border-t border-[var(--ds-color-border,#2A2A2E)] flex items-center justify-between gap-2">
            <label
              className="relative w-8 h-8 rounded-full border border-[var(--ds-color-border,#2A2A2E)] bg-[var(--ds-color-surface-subtle,#1D1B1D)] flex items-center justify-center cursor-pointer shrink-0"
              title="Pick accent color"
              aria-label="Pick accent color"
            >
              <span
                className="w-4 h-4 rounded-full"
                style={{
                  background: "conic-gradient(#f43f5e, #f59e0b, #10b981, #0ea5e9, #8b5cf6, #f43f5e)",
                }}
              />
              <input
                type="color"
                value={activeAccent}
                onChange={(e) => setPickedColor(e.target.value)}
                className="opacity-0 absolute inset-0 w-full h-full cursor-pointer"
                aria-label="Player accent color"
              />
            </label>

            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] cursor-pointer shrink-0"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  {!isMuted && <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />}
                </svg>
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setIsMuted(false);
                  setVolume(Number(e.target.value));
                }}
                aria-label="Volume"
                style={{ accentColor: activeAccent }}
                className="w-full max-w-[96px] cursor-pointer h-1"
              />
            </div>

            {tracks.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPlaylist((s) => !s)}
                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-full border border-[var(--ds-color-border,#2A2A2E)] bg-[var(--ds-color-surface-subtle,#1D1B1D)] text-xs font-medium text-[var(--ds-color-foreground,#F5F1E8)] hover:bg-[var(--ds-color-surface-hover,#262426)] transition-colors cursor-pointer shrink-0"
              >
                <span>Playlist</span>
                <span
                  className="px-1.5 py-0.2 rounded-full text-[10px] font-bold text-black"
                  style={{ backgroundColor: activeAccent }}
                >
                  {tracks.length}
                </span>
              </button>
            )}
          </div>

          {/* Collapsible Tracklist */}
          {showPlaylist && tracks.length > 0 && (
            <div className="mt-3 max-h-36 overflow-y-auto flex flex-col gap-1 pr-0.5">
              {tracks.map((item, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectIndex(idx, true)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--ds-color-surface-active,#2A2729)] text-[var(--ds-color-foreground,#FFFFFF)]"
                        : "text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:bg-[var(--ds-color-surface-hover,#1F1D1F)] hover:text-[var(--ds-color-foreground,#FFFFFF)]"
                    }`}
                  >
                    <span className="truncate font-medium">{item.title}</span>
                    <span className="text-[11px] text-[var(--ds-color-muted-foreground,#737373)] shrink-0 truncate max-w-[90px]">
                      {item.artist}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WaveformPlayer;
