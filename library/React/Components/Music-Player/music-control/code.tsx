import { useCallback, useEffect, useRef, useState } from "react";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  src: string;
  /** Optional HSL hue (0-360) for the track's accent glow */
  hue?: number;
}

export interface MusicControlProps {
  tracks: MusicTrack[];
  /** Initial volume from 0 to 1 (defaults to 0.5) */
  initialVolume?: number;
  /** Popover horizontal alignment relative to trigger on sm+ screens */
  popoverAlign?: "left" | "right";
  /** Optional custom className for the wrapper */
  className?: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function getHue(track: MusicTrack | undefined, index: number): number {
  if (typeof track?.hue === "number") return ((track.hue % 360) + 360) % 360;
  const palette = [262, 168, 200, 340, 32, 150];
  return palette[Math.max(0, index) % palette.length];
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className={`w-[2px] rounded-full bg-current transition-all duration-300 motion-reduce:transition-none ${
            active ? "animate-pulse motion-reduce:animate-none" : "opacity-45"
          }`}
          style={{
            height: active ? `${[65, 100, 50][bar]}%` : "35%",
            animationDelay: `${bar * 140}ms`,
          }}
        />
      ))}
    </span>
  );
}

export function MusicControl({
  tracks,
  initialVolume = 0.5,
  popoverAlign = "right",
  className = "",
}: MusicControlProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(Math.max(0, Math.min(1, initialVolume)));
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const track = tracks[currentIndex];
  const hue = getHue(track, currentIndex);
  const accent = `hsl(${hue} 70% 58%)`;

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

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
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

      {/* Sleek Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={track ? `Music player: ${track.title}` : "Music player"}
        className={`inline-flex items-center gap-2 h-9 px-3 rounded-full border text-xs font-medium transition-all motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] ${
          isOpen
            ? "bg-[var(--ds-color-surface-hover,#1C1C20)] border-[var(--ds-color-border-strong,#3F3F46)] text-[var(--ds-color-foreground,#FFFFFF)]"
            : "bg-[var(--ds-color-surface,#141416)]/95 hover:bg-[var(--ds-color-surface-hover,#1C1C20)] border-[var(--ds-color-border,#2A2A2A)] text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)]"
        }`}
      >
        <span style={{ color: isPlaying && !isMuted ? accent : undefined }}>
          <Equalizer active={isPlaying && !isMuted} />
        </span>
        <span className="max-w-[120px] truncate">
          {track ? track.title : "Music"}
        </span>
      </button>

      {/* Responsive Glassmorphic Popover */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Music Player"
          className={`fixed inset-x-3 top-20 sm:inset-x-auto sm:top-full sm:mt-2 sm:absolute ${alignClass} z-50 sm:w-80 sm:max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--ds-color-border,#2A2A2A)] bg-[var(--ds-color-surface,#141417)]/95 backdrop-blur-xl p-4 text-[var(--ds-color-foreground,#F5F1E8)] shadow-2xl`}
        >
          {/* Header: Disc + Title + Mute + Minimize */}
          <div className="flex items-center gap-3">
            <div
              className="relative w-11 h-11 rounded-xl shrink-0 border border-[var(--ds-color-border,#2A2A2A)] flex items-center justify-center overflow-hidden"
              style={{
                background: `radial-gradient(circle at 30% 30%, hsl(${hue} 60% 52%), hsl(${hue} 40% 22%))`,
              }}
            >
              <span
                className={`w-3 h-3 rounded-full border border-white/50 bg-black/45 ${
                  isPlaying ? "animate-spin motion-reduce:animate-none" : ""
                }`}
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate text-[var(--ds-color-foreground,#F5F1E8)]">
                {track?.title ?? "No track"}
              </p>
              <p className="text-xs text-[var(--ds-color-muted-foreground,#A3A3A3)] truncate">
                {track?.artist ?? "—"}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute" : "Mute"}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                {isMuted ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M22 9l-6 6M16 9l6 6" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M11 5L6 9H2v6h4l5 4V5z" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Minimize player"
                title="Minimize"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Progress Scrubber */}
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
              className="group relative h-1.5 w-full rounded-full bg-[var(--ds-color-border,rgba(255,255,255,0.12))] cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
            >
              <div
                className="h-full rounded-full transition-[width] duration-100 motion-reduce:transition-none"
                style={{ width: `${progressPct}%`, backgroundColor: accent }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-[var(--ds-color-muted-foreground,#A3A3A3)] tabular-nums">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShuffle((s) => !s)}
              aria-label="Toggle shuffle"
              aria-pressed={shuffle}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] ${
                shuffle
                  ? "bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))]"
                  : "text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)]"
              }`}
              style={shuffle ? { color: accent } : undefined}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
              </svg>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous track"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? "Pause" : "Play"}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md transition-transform motion-reduce:transition-none active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
                style={{ backgroundColor: accent }}
              >
                {isPlaying ? (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 translate-x-[1px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next track"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] hover:bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" />
                </svg>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRepeat((r) => !r)}
              aria-label="Toggle repeat"
              aria-pressed={repeat}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] ${
                repeat
                  ? "bg-[var(--ds-color-surface-hover,rgba(255,255,255,0.1))]"
                  : "text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)]"
              }`}
              style={repeat ? { color: accent } : undefined}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M17 1l4 4-4 4" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <path d="M7 23l-4-4 4-4" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </button>
          </div>

          {/* Volume & Playlist Toggle */}
          <div className="mt-3 pt-3 border-t border-[var(--ds-color-border,#2A2A2A)] flex items-center justify-between gap-3">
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
              style={{ accentColor: accent }}
              className="w-28 cursor-pointer h-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
            />
            {tracks.length > 1 && (
              <button
                type="button"
                onClick={() => setShowPlaylist((s) => !s)}
                className="text-[11px] font-medium text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:text-[var(--ds-color-foreground,#FFFFFF)] transition-colors cursor-pointer rounded px-1.5 py-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)]"
              >
                {showPlaylist ? "Hide queue" : `Queue (${tracks.length})`}
              </button>
            )}
          </div>

          {/* Collapsible Tracklist */}
          {showPlaylist && tracks.length > 0 && (
            <div className="mt-2.5 max-h-40 overflow-y-auto flex flex-col gap-1 pr-0.5">
              {tracks.map((item, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectIndex(idx, true)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] ${
                      active
                        ? "bg-[var(--ds-color-surface-active,#2A2A2A)] text-[var(--ds-color-foreground,#FFFFFF)]"
                        : "text-[var(--ds-color-muted-foreground,#A3A3A3)] hover:bg-[var(--ds-color-surface-hover,#1F1F1F)] hover:text-[var(--ds-color-foreground,#FFFFFF)]"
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

export default MusicControl;
