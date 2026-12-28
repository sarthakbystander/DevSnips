import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

/* ═══════════════════════════════════════════════════════════════════════════
   Types
   ═══════════════════════════════════════════════════════════════════════════ */

export interface MusicPlayerTrack {
  id: string;
  title: string;
  artist: string;
  url: string;
  filename?: string;
  format?: string;
}

export interface MusicPlayerState {
  playlist: MusicPlayerTrack[];
  currentTrack: MusicPlayerTrack | null;
  queue: MusicPlayerTrack[];
  queueIndex: number;
  isPlaying: boolean;
  isFading: boolean;
  awaitingGesture: boolean;
  userPaused: boolean;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeatOne: boolean;
  currentTime: number;
  duration: number;
  error: string | null;
}

export interface MusicPlayerWaveformProps {
  tracks?: MusicPlayerTrack[];
  albumName?: string;
  defaultVolume?: number;
  defaultHue?: number;
  defaultOpen?: boolean;
  autoStart?: boolean;
  popoverAlign?: "left" | "right";
  className?: string;
}

export interface IconProps {
  className?: string;
  size?: number | string;
}

export interface WakeSliderProps {
  bars?: number;
  wake?: number;
  value?: number;
  onChange?: (value: number) => void;
  ariaLabel?: string;
  tabIndex?: number;
  barHeight?: number;
  compact?: boolean;
  showValue?: boolean;
  className?: string;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Constants & helpers
   ═══════════════════════════════════════════════════════════════════════════ */

const STORAGE_VOLUME_KEY = "music_player_waveform_volume";
const STORAGE_MUTED_KEY = "music_player_waveform_muted";
const HUE_STORAGE_KEY = "music_player_waveform_hue_v1";

const DEFAULT_VOLUME = 0.35;
const DEFAULT_HUE = 158;
const ENTRY_FADE_MS = 1800;
const TRACK_FADE_MS = 900;
const PAUSE_FADE_MS = 220;
const SWITCH_FADE_OUT_MS = 140;
const WAVEFORM_BAR_COUNT = 56;
const WAKE_BAR_HEIGHT = 20;
const WAKE_GAP = 4;
const WAKE_BAR = 3;

const TRACK_PALETTE = [152, 24, 198, 38, 12, 168, 46, 212, 344, 88, 184, 28];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function clampVolume(value: number, fallback = DEFAULT_VOLUME): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(0, Math.min(1, value));
}

function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function detectMutableElementVolume(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const probe = document.createElement("audio");
    probe.volume = 0.5;
    return Math.abs(probe.volume - 0.5) < 0.01;
  } catch {
    return true;
  }
}

function readStoredVolume(fallback = DEFAULT_VOLUME): number {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_VOLUME_KEY);
    if (raw === null) return fallback;
    const parsed = parseFloat(raw);
    return Number.isFinite(parsed) ? clampVolume(parsed, fallback) : fallback;
  } catch {
    return fallback;
  }
}

function readStoredMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_MUTED_KEY) === "true";
  } catch {
    return false;
  }
}

interface HuePreference {
  followTrack: boolean;
  lockedHue: number;
}

function readHuePreference(fallbackHue = DEFAULT_HUE): HuePreference {
  if (typeof window === "undefined") {
    return { followTrack: true, lockedHue: fallbackHue };
  }
  try {
    const raw = localStorage.getItem(HUE_STORAGE_KEY);
    if (!raw) return { followTrack: true, lockedHue: fallbackHue };
    const parsed = JSON.parse(raw) as Partial<HuePreference>;
    const hue =
      typeof parsed.lockedHue === "number" && Number.isFinite(parsed.lockedHue)
        ? ((parsed.lockedHue % 360) + 360) % 360
        : fallbackHue;
    return {
      followTrack: typeof parsed.followTrack === "boolean" ? parsed.followTrack : true,
      lockedHue: hue,
    };
  } catch {
    return { followTrack: true, lockedHue: fallbackHue };
  }
}

function writeHuePreference(pref: HuePreference): void {
  try {
    localStorage.setItem(HUE_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // ignore storage errors
  }
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getTrackBaseHue(trackId: string, index: number): number {
  if (index >= 0) {
    return TRACK_PALETTE[index % TRACK_PALETTE.length];
  }
  return hashSeed(trackId) % 360;
}

function generateWaveformBars(seedKey: string): number[] {
  let state = hashSeed(seedKey) || 1;
  const bars: number[] = [];
  for (let i = 0; i < WAVEFORM_BAR_COUNT; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const rand = (state & 0xffff) / 0xffff;
    const pos = i / (WAVEFORM_BAR_COUNT - 1);
    const envelope = 0.55 + 0.45 * Math.sin(pos * Math.PI);
    const height = Math.round((0.22 + rand * 0.78) * envelope * 100);
    bars.push(Math.max(20, Math.min(100, height)));
  }
  return bars;
}

/* ═══════════════════════════════════════════════════════════════════════════
   Icons
   ═══════════════════════════════════════════════════════════════════════════ */

function PlayerPlayIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M7 4v16l13 -8z" />
    </svg>
  );
}

function PlayerPauseIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M6 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" />
      <path d="M14 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z" />
    </svg>
  );
}

function PlayerSkipForwardIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M4 5v14l12 -7z" />
      <path d="M20 5l0 14" />
    </svg>
  );
}

function PlayerSkipBackIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M20 5v14l-12 -7z" />
      <path d="M4 5l0 14" />
    </svg>
  );
}

function VolumeIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M15 8a5 5 0 0 1 0 8" />
      <path d="M17.7 5a9 9 0 0 1 0 14" />
      <path d="M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5" />
    </svg>
  );
}

function VolumeOffIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M15 8a5 5 0 0 1 1.912 4.934m-1.377 2.602a5 5 0 0 1 -.535 .464" />
      <path d="M17.7 5a9 9 0 0 1 2.362 11.086m-1.676 2.299a9 9 0 0 1 -.686 .615" />
      <path d="M9.069 5.054l.431 -.554a.8 .8 0 0 1 1.5 .5v2m0 4v8a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l1.294 -1.664" />
      <path d="M3 3l18 18" />
    </svg>
  );
}

function ArrowsShuffleIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M18 4l3 3l-3 3" />
      <path d="M18 20l3 -3l-3 -3" />
      <path d="M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5" />
      <path d="M21 7h-5a4.978 4.978 0 0 0 -3 1m-4 8a4.984 4.984 0 0 1 -3 1h-3" />
    </svg>
  );
}

function RepeatOnceIcon({ className = "w-4 h-4", size }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={size ? { width: size, height: size } : undefined}
    >
      <path d="M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3" />
      <path d="M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3" />
      <path d="M11 11l1 -1v4" />
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Web Audio Engine
   ═══════════════════════════════════════════════════════════════════════════ */

type Listener = (state: MusicPlayerState) => void;

export const INITIAL_MUSIC_STATE: MusicPlayerState = {
  playlist: [],
  currentTrack: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  isFading: false,
  awaitingGesture: false,
  userPaused: false,
  volume: DEFAULT_VOLUME,
  muted: false,
  shuffle: true,
  repeatOne: false,
  currentTime: 0,
  duration: 0,
  error: null,
};

export class MusicPlayerController {
  private audio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private sourceNode: MediaElementAudioSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private readonly canUseElementVolume: boolean;

  private listeners = new Set<Listener>();
  private history: MusicPlayerTrack[] = [];
  private rafFadeId: number | null = null;
  private switchTimerId: number | null = null;
  private gestureBound = false;
  private initialized = false;
  private playGeneration = 0;
  private defaultVolume = DEFAULT_VOLUME;
  private gestureHandler: (() => void) | null = null;

  private state: MusicPlayerState = {
    ...INITIAL_MUSIC_STATE,
    volume: readStoredVolume(DEFAULT_VOLUME),
    muted: readStoredMuted(),
  };

  constructor() {
    this.canUseElementVolume = detectMutableElementVolume();
  }

  public getSnapshot = (): MusicPlayerState => this.state;

  public subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public setPlaylist(tracks: MusicPlayerTrack[], defaultVolume = DEFAULT_VOLUME): void {
    this.defaultVolume = clampVolume(defaultVolume, DEFAULT_VOLUME);
    const sameList =
      tracks.length === this.state.playlist.length &&
      tracks.every((t, i) => t.id === this.state.playlist[i]?.id && t.url === this.state.playlist[i]?.url);
    if (sameList) return;

    const currentTrack =
      this.state.currentTrack && tracks.some((t) => t.id === this.state.currentTrack?.id)
        ? this.state.currentTrack
        : tracks[0] ?? null;

    this.setState({
      playlist: tracks,
      queue: this.state.shuffle ? fisherYatesShuffle(tracks) : [...tracks],
      queueIndex: 0,
      currentTrack,
      volume: readStoredVolume(this.defaultVolume),
    });
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  private setState(partial: Partial<MusicPlayerState>): void {
    this.state = { ...this.state, ...partial };
    this.emit();
  }

  private getEffectiveVolume(): number {
    return this.state.muted ? 0 : this.state.volume;
  }

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (this.audio) return this.audio;

    const audio = new Audio();
    audio.preload = "auto";
    audio.loop = false;

    audio.addEventListener("timeupdate", () => {
      this.setState({
        currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
        duration: Number.isFinite(audio.duration) ? audio.duration : this.state.duration,
      });
    });

    audio.addEventListener("loadedmetadata", () => {
      this.setState({
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      });
    });

    audio.addEventListener("play", () => {
      this.setState({ isPlaying: true, awaitingGesture: false, error: null });
    });

    audio.addEventListener("pause", () => {
      this.setState({ isPlaying: false });
    });

    audio.addEventListener("ended", () => {
      if (this.state.repeatOne && this.state.currentTrack) {
        void this.playTrack(this.state.currentTrack, 400, false);
      } else {
        void this.next(false);
      }
    });

    audio.addEventListener("error", () => {
      const mediaError = audio.error;
      if (!mediaError || mediaError.code === MediaError.MEDIA_ERR_ABORTED) return;
      this.setState({
        error: "Unable to load track",
        isPlaying: false,
      });
    });

    this.audio = audio;
    return audio;
  }

  private ensureGainGraph(audio: HTMLAudioElement): void {
    if (typeof window === "undefined") return;
    if (!this.audioCtx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === "suspended") {
      void this.audioCtx.resume().catch(() => {});
    }
    if (!this.sourceNode) {
      this.sourceNode = this.audioCtx.createMediaElementSource(audio);
      this.analyserNode = this.audioCtx.createAnalyser();
      this.analyserNode.fftSize = 64;
      this.analyserNode.smoothingTimeConstant = 0.72;
      this.freqData = new Uint8Array(this.analyserNode.frequencyBinCount);

      if (!this.canUseElementVolume) {
        this.gainNode = this.audioCtx.createGain();
        this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);
        this.sourceNode.connect(this.gainNode);
        this.gainNode.connect(this.analyserNode);
        this.analyserNode.connect(this.audioCtx.destination);
        audio.volume = 1;
      } else {
        this.sourceNode.connect(this.analyserNode);
        this.analyserNode.connect(this.audioCtx.destination);
      }
    }
  }

  public getFrequencyLevels(barCount = 3): number[] | null {
    if (
      !this.analyserNode ||
      !this.freqData ||
      !this.audioCtx ||
      this.audioCtx.state !== "running" ||
      !this.state.isPlaying ||
      this.state.muted
    ) {
      return null;
    }

    this.analyserNode.getByteFrequencyData(this.freqData);
    const usableBins = Math.max(barCount, Math.floor(this.freqData.length * 0.7));
    const binsPerBar = Math.max(1, Math.floor(usableBins / barCount));
    const levels: number[] = [];

    for (let i = 0; i < barCount; i++) {
      const start = i * binsPerBar;
      const end = i === barCount - 1 ? usableBins : Math.min(usableBins, start + binsPerBar);
      let sum = 0;
      let count = 0;
      for (let b = start; b < end; b++) {
        sum += this.freqData[b];
        count++;
      }
      const avg = count > 0 ? sum / count / 255 : 0;
      const boosted = Math.min(1, Math.max(0.16, Math.pow(avg, 0.78) * 1.15));
      levels.push(boosted);
    }

    return levels;
  }

  public getBassEnergy(): number {
    if (
      !this.analyserNode ||
      !this.freqData ||
      !this.audioCtx ||
      this.audioCtx.state !== "running" ||
      !this.state.isPlaying ||
      this.state.muted
    ) {
      return 0;
    }
    this.analyserNode.getByteFrequencyData(this.freqData);
    const bins = Math.min(4, this.freqData.length);
    if (bins === 0) return 0;
    let sum = 0;
    for (let i = 0; i < bins; i++) {
      sum += this.freqData[i];
    }
    return Math.min(1, Math.pow(sum / bins / 255, 0.85));
  }

  public getCurrentProgress(): { currentTime: number; duration: number } {
    const currentTime =
      this.audio && Number.isFinite(this.audio.currentTime)
        ? this.audio.currentTime
        : this.state.currentTime;
    const duration =
      this.audio && Number.isFinite(this.audio.duration) && this.audio.duration > 0
        ? this.audio.duration
        : this.state.duration;
    return { currentTime, duration };
  }

  private cancelFade(): void {
    if (this.rafFadeId !== null) {
      cancelAnimationFrame(this.rafFadeId);
      this.rafFadeId = null;
    }
    if (this.switchTimerId !== null) {
      window.clearTimeout(this.switchTimerId);
      this.switchTimerId = null;
    }
    if (this.audioCtx && this.gainNode) {
      this.gainNode.gain.cancelScheduledValues(this.audioCtx.currentTime);
    }
  }

  private getCurrentGain(): number {
    if (this.gainNode && !this.canUseElementVolume) {
      return this.gainNode.gain.value;
    }
    return this.audio ? this.audio.volume : this.getEffectiveVolume();
  }

  private applyInstantGain(target: number): void {
    const clamped = clampVolume(target, this.defaultVolume);
    if (this.gainNode && this.audioCtx && !this.canUseElementVolume) {
      const now = this.audioCtx.currentTime;
      this.gainNode.gain.cancelScheduledValues(now);
      this.gainNode.gain.setValueAtTime(clamped, now);
    } else if (this.audio) {
      this.audio.volume = clamped;
    }
  }

  private rampGain(from: number, to: number, durationMs: number, onComplete?: () => void): void {
    this.cancelFade();
    const startVal = clampVolume(from, this.defaultVolume);
    const endVal = clampVolume(to, this.defaultVolume);

    if (durationMs <= 16) {
      this.applyInstantGain(endVal);
      this.setState({ isFading: false });
      onComplete?.();
      return;
    }

    if (this.gainNode && this.audioCtx && !this.canUseElementVolume) {
      const now = this.audioCtx.currentTime;
      const endTime = now + durationMs / 1000;
      this.gainNode.gain.setValueAtTime(startVal, now);
      this.gainNode.gain.linearRampToValueAtTime(endVal, endTime);
      this.setState({ isFading: true });
      this.switchTimerId = window.setTimeout(() => {
        this.switchTimerId = null;
        this.setState({ isFading: false });
        onComplete?.();
      }, durationMs);
      return;
    }

    if (!this.audio) {
      onComplete?.();
      return;
    }

    const audio = this.audio;
    audio.volume = startVal;
    this.setState({ isFading: true });

    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      audio.volume = clampVolume(startVal + (endVal - startVal) * eased, this.defaultVolume);

      if (progress < 1) {
        this.rafFadeId = requestAnimationFrame(step);
      } else {
        this.rafFadeId = null;
        audio.volume = endVal;
        this.setState({ isFading: false });
        onComplete?.();
      }
    };

    this.rafFadeId = requestAnimationFrame(step);
  }

  private buildInitialQueue(): MusicPlayerTrack[] {
    if (this.state.playlist.length === 0) return [];
    return this.state.shuffle
      ? fisherYatesShuffle(this.state.playlist)
      : [...this.state.playlist];
  }

  private bindGestureUnlock(): void {
    if (this.gestureBound || typeof window === "undefined") return;
    this.gestureBound = true;

    const handleGesture = () => {
      if (this.state.userPaused || this.state.muted || this.state.isPlaying) {
        this.unbindGestureUnlock();
        return;
      }
      this.unbindGestureUnlock();
      void this.unlockAndPlay(ENTRY_FADE_MS);
    };

    this.gestureHandler = handleGesture;
    window.addEventListener("pointerdown", handleGesture, { capture: true, passive: true });
    window.addEventListener("keydown", handleGesture, { capture: true, passive: true });
  }

  private unbindGestureUnlock(): void {
    if (!this.gestureBound || typeof window === "undefined") return;
    if (this.gestureHandler) {
      window.removeEventListener("pointerdown", this.gestureHandler, { capture: true });
      window.removeEventListener("keydown", this.gestureHandler, { capture: true });
      this.gestureHandler = null;
    }
    this.gestureBound = false;
  }

  public initSession(autoStart = false): void {
    if (typeof window === "undefined" || this.state.playlist.length === 0) return;
    if (this.initialized && this.state.currentTrack) {
      if (autoStart && this.state.awaitingGesture && !this.state.userPaused && !this.state.muted) {
        this.bindGestureUnlock();
      }
      return;
    }

    this.initialized = true;
    const queue = this.buildInitialQueue();
    const firstTrack = queue[0];
    this.history = [];

    this.setState({
      queue,
      queueIndex: 0,
      currentTrack: firstTrack,
      userPaused: false,
      currentTime: 0,
      duration: 0,
      error: null,
    });

    if (autoStart && !this.state.muted) {
      void this.playTrack(firstTrack, ENTRY_FADE_MS, false);
    }
  }

  public stopAndResetSession(): void {
    this.unbindGestureUnlock();
    this.cancelFade();
    this.initialized = false;
    this.history = [];
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.setState({
      isPlaying: false,
      isFading: false,
      awaitingGesture: false,
      currentTime: 0,
    });
  }

  private async unlockAndPlay(fadeMs: number): Promise<void> {
    if (!this.state.currentTrack) return;
    await this.playTrack(this.state.currentTrack, fadeMs, true);
  }

  private async playTrack(
    track: MusicPlayerTrack,
    fadeMs: number,
    fromUserGesture: boolean
  ): Promise<void> {
    const audio = this.ensureAudio();
    if (!audio) return;

    const gen = ++this.playGeneration;
    this.cancelFade();

    if (fromUserGesture) {
      this.ensureGainGraph(audio);
    }

    const srcChanged = !audio.src || !audio.src.endsWith(track.url);
    if (srcChanged) {
      audio.src = track.url;
      audio.currentTime = 0;
    }

    const targetVol = this.getEffectiveVolume();
    this.applyInstantGain(0);

    try {
      await audio.play();
      if (gen !== this.playGeneration) return;
      this.unbindGestureUnlock();
      this.setState({
        currentTrack: track,
        isPlaying: true,
        awaitingGesture: false,
        userPaused: false,
        error: null,
      });
      this.rampGain(0, targetVol, fadeMs);
    } catch (err) {
      if (gen !== this.playGeneration) return;
      const domErr = err as { name?: string };
      if (domErr?.name === "AbortError") return;

      if (domErr?.name === "NotAllowedError" || !fromUserGesture) {
        this.setState({
          currentTrack: track,
          isPlaying: false,
          awaitingGesture: true,
        });
        this.bindGestureUnlock();
      } else {
        this.setState({
          isPlaying: false,
          error: "Playback failed",
        });
      }
    }
  }

  public async togglePlay(): Promise<void> {
    if (!this.state.currentTrack) {
      this.initSession(true);
      return;
    }

    const audio = this.ensureAudio();
    if (!audio) return;

    if (this.state.isPlaying) {
      this.setState({ userPaused: true, awaitingGesture: false });
      this.unbindGestureUnlock();
      const startVol = this.getCurrentGain();
      this.rampGain(startVol, 0, PAUSE_FADE_MS, () => {
        audio.pause();
      });
      return;
    }

    this.setState({ userPaused: false, awaitingGesture: false });
    if (this.state.muted) {
      this.setMuted(false);
    }
    this.ensureGainGraph(audio);
    const targetVol = this.getEffectiveVolume() || this.defaultVolume;
    if (this.state.volume === 0) {
      this.setVolume(this.defaultVolume);
    }
    this.applyInstantGain(0);
    try {
      if (!audio.src || !audio.src.endsWith(this.state.currentTrack.url)) {
        audio.src = this.state.currentTrack.url;
      }
      await audio.play();
      this.rampGain(0, targetVol, 500);
    } catch {
      await this.playTrack(this.state.currentTrack, 500, true);
    }
  }

  public async ensurePlayingFromHeaderClick(): Promise<void> {
    if (this.audio && this.state.isPlaying) {
      this.ensureGainGraph(this.audio);
    }
    if (this.state.awaitingGesture && !this.state.userPaused && !this.state.muted) {
      await this.unlockAndPlay(ENTRY_FADE_MS);
    }
  }

  private transitionAndPlay(
    track: MusicPlayerTrack,
    nextIndex: number,
    nextQueue: MusicPlayerTrack[],
    fromUserGesture: boolean
  ): void {
    this.setState({
      currentTrack: track,
      queueIndex: nextIndex,
      queue: nextQueue,
      currentTime: 0,
      duration: 0,
      userPaused: false,
    });

    if (this.audio && this.state.isPlaying) {
      const startVol = this.getCurrentGain();
      this.rampGain(startVol, 0, SWITCH_FADE_OUT_MS, () => {
        void this.playTrack(track, TRACK_FADE_MS, fromUserGesture);
      });
    } else {
      void this.playTrack(track, TRACK_FADE_MS, fromUserGesture);
    }
  }

  public async next(fromUserGesture = true): Promise<void> {
    const { playlist, queue, queueIndex, currentTrack, shuffle } = this.state;
    if (playlist.length === 0) return;

    if (currentTrack) {
      this.history.push(currentTrack);
      if (this.history.length > 30) this.history.shift();
    }

    let nextQueue = queue.length > 0 ? queue : this.buildInitialQueue();
    let nextIndex = queueIndex + 1;

    if (nextIndex >= nextQueue.length) {
      if (shuffle) {
        nextQueue = fisherYatesShuffle(playlist);
        if (nextQueue.length > 1 && currentTrack && nextQueue[0].id === currentTrack.id) {
          const swapIdx = 1 + Math.floor(Math.random() * (nextQueue.length - 1));
          [nextQueue[0], nextQueue[swapIdx]] = [nextQueue[swapIdx], nextQueue[0]];
        }
      } else {
        nextQueue = [...playlist];
      }
      nextIndex = 0;
    }

    this.transitionAndPlay(nextQueue[nextIndex], nextIndex, nextQueue, fromUserGesture);
  }

  public async previous(fromUserGesture = true): Promise<void> {
    const { currentTrack, queue, queueIndex, playlist } = this.state;
    if (playlist.length === 0) return;

    if (this.audio && this.audio.currentTime > 3 && currentTrack) {
      this.audio.currentTime = 0;
      if (!this.state.isPlaying) {
        await this.playTrack(currentTrack, 400, fromUserGesture);
      }
      return;
    }

    const prevFromHistory = this.history.pop();
    if (prevFromHistory) {
      const foundIdx = queue.findIndex((t) => t.id === prevFromHistory.id);
      const nextIdx = foundIdx >= 0 ? foundIdx : queueIndex;
      this.transitionAndPlay(prevFromHistory, nextIdx, queue, fromUserGesture);
      return;
    }

    if (queue.length > 0) {
      const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
      this.transitionAndPlay(queue[prevIdx], prevIdx, queue, fromUserGesture);
    }
  }

  public async selectTrack(trackId: string): Promise<void> {
    const track = this.state.playlist.find((t) => t.id === trackId);
    if (!track) return;

    if (this.state.currentTrack && this.state.currentTrack.id !== track.id) {
      this.history.push(this.state.currentTrack);
    }

    let nextQueue = [...this.state.queue];
    let nextIdx = nextQueue.findIndex((t) => t.id === track.id);
    if (nextIdx === -1) {
      nextQueue = this.buildInitialQueue();
      nextIdx = Math.max(0, nextQueue.findIndex((t) => t.id === track.id));
    }

    if (this.state.muted) {
      this.setMuted(false);
    }
    this.transitionAndPlay(track, nextIdx, nextQueue, true);
  }

  public async playRandomNow(): Promise<void> {
    const { playlist, currentTrack } = this.state;
    if (playlist.length === 0) return;

    const nextQueue = fisherYatesShuffle(playlist);
    if (nextQueue.length > 1 && currentTrack && nextQueue[0].id === currentTrack.id) {
      const swapIdx = 1 + Math.floor(Math.random() * (nextQueue.length - 1));
      [nextQueue[0], nextQueue[swapIdx]] = [nextQueue[swapIdx], nextQueue[0]];
    }
    if (currentTrack) {
      this.history.push(currentTrack);
    }
    if (this.state.muted) {
      this.setMuted(false);
    }
    this.setState({ shuffle: true });
    this.transitionAndPlay(nextQueue[0], 0, nextQueue, true);
  }

  public toggleShuffle(): void {
    const nextShuffle = !this.state.shuffle;
    const { currentTrack, playlist } = this.state;

    if (nextShuffle && playlist.length > 0) {
      const rest = fisherYatesShuffle(playlist.filter((t) => t.id !== currentTrack?.id));
      const newQueue = currentTrack ? [currentTrack, ...rest] : rest;
      this.setState({ shuffle: true, queue: newQueue, queueIndex: 0 });
    } else if (playlist.length > 0) {
      const idx = currentTrack
        ? Math.max(0, playlist.findIndex((t) => t.id === currentTrack.id))
        : 0;
      this.setState({ shuffle: false, queue: [...playlist], queueIndex: idx });
    } else {
      this.setState({ shuffle: nextShuffle });
    }
  }

  public toggleRepeatOne(): void {
    this.setState({ repeatOne: !this.state.repeatOne });
  }

  public setVolume(nextVolume: number): void {
    const clamped = clampVolume(nextVolume, this.defaultVolume);
    const shouldUnmute = clamped > 0 && this.state.muted;
    const nextMuted = clamped === 0 ? true : shouldUnmute ? false : this.state.muted;

    try {
      localStorage.setItem(STORAGE_VOLUME_KEY, String(clamped));
      localStorage.setItem(STORAGE_MUTED_KEY, String(nextMuted));
    } catch {
      // ignore
    }

    this.cancelFade();
    this.setState({ volume: clamped, muted: nextMuted, isFading: false });
    this.applyInstantGain(nextMuted ? 0 : clamped);

    if (clamped > 0 && this.state.awaitingGesture && !this.state.userPaused) {
      void this.unlockAndPlay(500);
    }
  }

  public setMuted(muted: boolean): void {
    try {
      localStorage.setItem(STORAGE_MUTED_KEY, String(muted));
    } catch {
      // ignore
    }

    this.cancelFade();
    const targetVolume = muted
      ? 0
      : this.state.volume > 0
      ? this.state.volume
      : this.defaultVolume;

    if (!muted && this.state.volume === 0) {
      try {
        localStorage.setItem(STORAGE_VOLUME_KEY, String(this.defaultVolume));
      } catch {
        // ignore
      }
      this.setState({ muted: false, volume: this.defaultVolume, isFading: false });
    } else {
      this.setState({ muted, isFading: false });
    }

    this.applyInstantGain(targetVolume);

    if (!muted && !this.state.isPlaying && !this.state.userPaused && this.state.currentTrack) {
      void this.playTrack(this.state.currentTrack, 600, true);
    }
  }

  public toggleMute(): void {
    this.setMuted(!this.state.muted);
  }

  public seek(seconds: number): void {
    if (!this.audio || !Number.isFinite(seconds)) return;
    const max = Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
    const clamped = Math.max(0, Math.min(max, seconds));
    this.audio.currentTime = clamped;
    this.setState({ currentTime: clamped });
  }
}

export function createMusicPlayerController(): MusicPlayerController {
  return new MusicPlayerController();
}

export const musicPlayer = createMusicPlayerController();

/* ═══════════════════════════════════════════════════════════════════════════
   WakeSlider (physics-driven bar volume slider)
   ═══════════════════════════════════════════════════════════════════════════ */

export function WakeSlider({
  bars = 36,
  wake = 60,
  value: controlledValue,
  onChange,
  ariaLabel = "Value",
  tabIndex = 0,
  barHeight = WAKE_BAR_HEIGHT,
  compact = false,
  showValue = true,
  className = "",
}: WakeSliderProps = {}) {
  const n = Math.round(clamp(bars, 12, 64));
  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = useState(50);
  const value = isControlled ? Math.round(clamp(controlledValue, 0, 100)) : internalValue;
  const track = useRef<HTMLDivElement | null>(null);
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const st = useRef({
    energy: new Float32Array(n),
    down: false,
    lastX: 0,
    lastT: 0,
    speed: 0,
    raf: 0,
    at: value / 100,
    lastBar: -1,
  });
  const knob = useRef(wake);
  knob.current = wake;

  useEffect(() => {
    if (isControlled && !st.current.down) {
      st.current.at = clamp(controlledValue, 0, 100) / 100;
    }
  }, [isControlled, controlledValue]);

  useEffect(() => {
    st.current.energy = new Float32Array(n);
  }, [n]);

  const loop = () => {
    const s = st.current;
    if (s.raf) return;
    let prev = performance.now();
    const run = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      let live = false;
      const fall = Math.exp(-dt * 6.5);
      for (let i = 0; i < s.energy.length; i++) {
        s.energy[i] *= fall;
        if (s.energy[i] < 0.002) s.energy[i] = 0;
        else live = true;
        const b = els.current[i];
        if (b) b.style.transform = `scaleY(${(1 + s.energy[i] * 1.6).toFixed(3)})`;
      }
      s.raf = live || s.down ? requestAnimationFrame(run) : 0;
    };
    s.raf = requestAnimationFrame(run);
  };

  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  const to = (f: number, speed: number) => {
    const s = st.current;
    f = clamp(f, 0, 1);
    const from = s.at;
    s.at = f;
    const a = Math.round(from * (n - 1));
    const b = Math.round(f * (n - 1));
    const push = (1 - Math.exp(-speed / 900)) * (knob.current / 60);
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    for (let i = lo; i <= hi; i++) s.energy[i] = Math.max(s.energy[i], push);
    if (b !== s.lastBar) s.lastBar = b;
    const nextValue = Math.round(f * 100);
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
    loop();
  };

  const frac = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    return (clientX - r.left) / r.width;
  };

  const lit = Math.round((value / 100) * (n - 1));

  return (
    <div className={`wks${compact ? " wks-compact" : ""}${className ? ` ${className}` : ""}`}>
      <div
        ref={track}
        className="wks-track"
        role="slider"
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        style={{ width: n * (WAKE_BAR + WAKE_GAP) - WAKE_GAP, height: barHeight * 2.6 }}
        onPointerDown={(e) => {
          const s = st.current;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // scripted pointer
          }
          s.down = true;
          s.lastX = e.clientX;
          s.lastT = performance.now();
          s.speed = 0;
          to(frac(e.clientX), 0);
        }}
        onPointerMove={(e) => {
          const s = st.current;
          if (!s.down) return;
          const now = performance.now();
          const dt = Math.max(0.008, (now - s.lastT) / 1000);
          const v = Math.abs(e.clientX - s.lastX) / dt;
          s.speed = s.speed * 0.5 + v * 0.5;
          s.lastX = e.clientX;
          s.lastT = now;
          to(frac(e.clientX), s.speed);
        }}
        onPointerUp={(e) => {
          st.current.down = false;
          try {
            e.currentTarget.releasePointerCapture(e.pointerId);
          } catch {
            // never captured
          }
        }}
        onPointerCancel={() => {
          st.current.down = false;
        }}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1;
          let next: number | null = null;
          if (e.key === "ArrowRight" || e.key === "ArrowUp") next = value + step;
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = value - step;
          if (e.key === "Home") next = 0;
          if (e.key === "End") next = 100;
          if (next === null) return;
          e.preventDefault();
          to(clamp(next, 0, 100) / 100, 600);
        }}
      >
        {Array.from({ length: n }, (_, i) => (
          <span
            key={i}
            ref={(b) => {
              els.current[i] = b;
            }}
            className="wks-bar"
            data-on={(value > 0 && i <= lit) || undefined}
            style={{ height: barHeight }}
          />
        ))}
      </div>
      {showValue && <span className="wks-value">{value}</span>}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Visual Sub-components
   ═══════════════════════════════════════════════════════════════════════════ */

function EqualizerBars({
  active,
  colorClass = "bg-current",
  heightClass = "h-3",
}: {
  active: boolean;
  colorClass?: string;
  heightClass?: string;
}) {
  const barRefs = useRef<(HTMLSpanElement | null)[]>([null, null, null]);
  const [hasLiveAnalyser, setHasLiveAnalyser] = useState(false);

  useEffect(() => {
    if (!active) {
      setHasLiveAnalyser(false);
      for (const el of barRefs.current) {
        if (el) el.style.transform = "";
      }
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let rafId = 0;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      const levels = musicPlayer.getFrequencyLevels(3);
      if (levels) {
        setHasLiveAnalyser((prev) => (prev ? prev : true));
        for (let i = 0; i < 3; i++) {
          const el = barRefs.current[i];
          if (el) el.style.transform = `scaleY(${levels[i].toFixed(3)})`;
        }
        rafId = requestAnimationFrame(tick);
      } else {
        setHasLiveAnalyser((prev) => (prev ? false : prev));
        for (const el of barRefs.current) {
          if (el) el.style.transform = "";
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [active]);

  return (
    <span className={`inline-flex items-end gap-[2px] ${heightClass}`} aria-hidden="true">
      <span
        ref={(el) => {
          barRefs.current[0] = el;
        }}
        className={`w-[2.5px] h-full rounded-full eq-bar ${colorClass} ${
          active ? (hasLiveAnalyser ? "" : "eq-bar-1") : "scale-y-[0.35] opacity-55"
        }`}
      />
      <span
        ref={(el) => {
          barRefs.current[1] = el;
        }}
        className={`w-[2.5px] h-full rounded-full eq-bar ${colorClass} ${
          active ? (hasLiveAnalyser ? "" : "eq-bar-2") : "scale-y-[0.55] opacity-55"
        }`}
      />
      <span
        ref={(el) => {
          barRefs.current[2] = el;
        }}
        className={`w-[2.5px] h-full rounded-full eq-bar ${colorClass} ${
          active ? (hasLiveAnalyser ? "" : "eq-bar-3") : "scale-y-[0.3] opacity-55"
        }`}
      />
    </span>
  );
}

function VinylDisc({
  sizePx,
  spinning,
  accentColor,
  muted,
  labelSize = "md",
}: {
  sizePx: number;
  spinning: boolean;
  accentColor: string;
  muted?: boolean;
  labelSize?: "sm" | "md";
}) {
  const labelPct = labelSize === "sm" ? "38%" : "36%";
  return (
    <div
      aria-hidden="true"
      className="relative rounded-full shrink-0 vinyl-spin select-none shadow-[0_6px_22px_rgba(0,0,0,0.65)]"
      style={{
        width: `${sizePx}px`,
        height: `${sizePx}px`,
        animationPlayState: spinning ? "running" : "paused",
        background: `
          radial-gradient(circle at 50% 50%,
            rgba(255,255,255,0.06) 0%,
            transparent 44%,
            rgba(255,255,255,0.04) 45%,
            transparent 46%,
            rgba(255,255,255,0.04) 58%,
            transparent 59%,
            rgba(255,255,255,0.04) 72%,
            transparent 73%,
            rgba(255,255,255,0.05) 86%,
            transparent 87%
          ),
          conic-gradient(from 40deg,
            #121316 0deg,
            #26282e 45deg,
            #121316 110deg,
            #1e2025 190deg,
            #111215 260deg,
            #25272d 320deg,
            #121316 360deg
          )
        `,
        border: "1px solid rgba(255,255,255,0.14)",
        opacity: muted ? 0.55 : 1,
      }}
    >
      <span
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/35 flex items-center justify-center"
        style={{
          width: labelPct,
          height: labelPct,
          background: `radial-gradient(circle at 35% 35%, ${accentColor}, hsl(var(--h) 48% 36%))`,
        }}
      >
        <span className="w-[26%] h-[26%] rounded-full bg-[#0A0A0A] border border-white/25" />
      </span>
      <span className="absolute left-1/2 top-[7%] -translate-x-1/2 w-[6%] h-[6%] rounded-full bg-white/75" />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main Component
   ═══════════════════════════════════════════════════════════════════════════ */

export function MusicPlayerWaveform({
  tracks = [],
  albumName = "DevSnips Audio",
  defaultVolume = DEFAULT_VOLUME,
  defaultHue = DEFAULT_HUE,
  defaultOpen = false,
  autoStart = false,
  popoverAlign = "right",
  className = "",
}: MusicPlayerWaveformProps = {}) {
  const [state, setState] = useState<MusicPlayerState>(INITIAL_MUSIC_STATE);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [panelMounted, setPanelMounted] = useState(defaultOpen);
  const [panelVisible, setPanelVisible] = useState(defaultOpen);
  const [activeView, setActiveView] = useState<"player" | "playlist">("player");
  const [huePref, setHuePref] = useState<HuePreference>({
    followTrack: true,
    lockedHue: defaultHue,
  });
  const [wheelOpen, setWheelOpen] = useState(false);
  const [cachedDurations, setCachedDurations] = useState<Record<string, number>>({});
  const [isMobile, setIsMobile] = useState(false);
  const [smoothTime, setSmoothTime] = useState(0);
  const [hoverScrub, setHoverScrub] = useState<{ ratio: number; time: number } | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const waveformRef = useRef<HTMLDivElement | null>(null);
  const waveformBarRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const miniRingRef = useRef<SVGCircleElement | null>(null);
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const wheelContainerRef = useRef<HTMLDivElement | null>(null);
  const playlistScrollRef = useRef<HTMLDivElement | null>(null);
  const activePlaylistItemRef = useRef<HTMLButtonElement | null>(null);
  const isScrubbingRef = useRef(false);
  const isDraggingWheelRef = useRef(false);

  const panelMountedRef = useRef(panelMounted);
  panelMountedRef.current = panelMounted;

  useEffect(() => {
    setHuePref(readHuePreference(defaultHue));
  }, [defaultHue]);

  useEffect(() => {
    musicPlayer.setPlaylist(tracks, defaultVolume);
  }, [tracks, defaultVolume]);

  useEffect(() => {
    const unsubscribe = musicPlayer.subscribe((next) => {
      setState((prev) => {
        if (
          !panelMountedRef.current &&
          prev.currentTrack?.id === next.currentTrack?.id &&
          prev.isPlaying === next.isPlaying &&
          prev.muted === next.muted &&
          prev.awaitingGesture === next.awaitingGesture &&
          prev.userPaused === next.userPaused &&
          prev.volume === next.volume &&
          prev.shuffle === next.shuffle &&
          prev.repeatOne === next.repeatOne &&
          prev.error === next.error
        ) {
          return prev;
        }
        return next;
      });
    });
    musicPlayer.initSession(autoStart);
    return () => {
      unsubscribe();
    };
  }, [autoStart]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (state.currentTrack && state.duration > 0) {
      const id = state.currentTrack.id;
      setCachedDurations((prev) =>
        prev[id] === state.duration ? prev : { ...prev, [id]: state.duration }
      );
    }
  }, [state.currentTrack, state.duration]);

  useEffect(() => {
    if (isOpen) {
      setPanelMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => {
          setPanelVisible(true);
        });
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    } else {
      setPanelVisible(false);
      setWheelOpen(false);
      const timer = window.setTimeout(() => {
        setPanelMounted(false);
      }, 200);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && activeView === "playlist") {
      const id = window.setTimeout(() => {
        const container = playlistScrollRef.current;
        const item = activePlaylistItemRef.current;
        if (container && item) {
          const targetTop = item.offsetTop - container.clientHeight / 2 + item.clientHeight / 2;
          container.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
        }
      }, 160);
      return () => window.clearTimeout(id);
    }
  }, [isOpen, activeView]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (wheelOpen && wheelContainerRef.current && !wheelContainerRef.current.contains(target)) {
        setWheelOpen(false);
      }
      const inTrigger = containerRef.current?.contains(target);
      const inPanel = panelRef.current?.contains(target);
      if (!inTrigger && !inPanel) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (wheelOpen) {
          event.stopPropagation();
          setWheelOpen(false);
          return;
        }
        setIsOpen(false);
        return;
      }

      if (event.key === " " || event.code === "Space") {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        const role = target?.getAttribute("role");
        const isInteractiveControl =
          tag === "BUTTON" ||
          tag === "INPUT" ||
          tag === "A" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          role === "slider" ||
          target?.isContentEditable;
        if (!isInteractiveControl) {
          event.preventDefault();
          void musicPlayer.togglePlay();
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, wheelOpen]);

  const track = state.currentTrack;
  const currentIndex = useMemo(() => {
    if (!track) return 0;
    const idx = state.playlist.findIndex((t) => t.id === track.id);
    return idx >= 0 ? idx : 0;
  }, [track, state.playlist]);

  const activeHue = useMemo(() => {
    if (!huePref.followTrack) return huePref.lockedHue;
    return getTrackBaseHue(track?.id ?? "default", currentIndex);
  }, [huePref, track?.id, currentIndex]);

  const isAudible = state.isPlaying && !state.muted;

  useEffect(() => {
    const RING_CIRCUMFERENCE = 2 * Math.PI * 13;

    const updateMiniRing = (ratio: number) => {
      if (miniRingRef.current) {
        const offset = RING_CIRCUMFERENCE * (1 - Math.min(1, Math.max(0, ratio)));
        miniRingRef.current.style.strokeDashoffset = `${offset.toFixed(2)}`;
      }
    };

    if (!state.isPlaying && !panelMounted) {
      const { currentTime, duration } = musicPlayer.getCurrentProgress();
      updateMiniRing(duration > 0 ? currentTime / duration : 0);
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let cancelled = false;
    let lastTimeSync = 0;

    const tick = (now: number) => {
      if (cancelled) return;
      const { currentTime, duration } = musicPlayer.getCurrentProgress();
      const ratio = duration > 0 ? currentTime / duration : 0;
      updateMiniRing(ratio);

      if (panelMounted) {
        if (now - lastTimeSync > 66) {
          lastTimeSync = now;
          setSmoothTime(currentTime);
        }

        if (!prefersReduced && isAudible) {
          const levels = musicPlayer.getFrequencyLevels(16);
          if (levels) {
            for (let i = 0; i < WAVEFORM_BAR_COUNT; i++) {
              const el = waveformBarRefs.current[i];
              if (!el) continue;
              const binIdx = Math.floor((i / WAVEFORM_BAR_COUNT) * levels.length);
              const energy = levels[binIdx] ?? 0.3;
              const scale = 0.55 + energy * 0.72;
              el.style.transform = `scaleY(${scale.toFixed(3)})`;
            }
          }
          const bass = musicPlayer.getBassEnergy();
          if (haloRef.current) {
            const haloScale = 1 + bass * 0.24;
            const haloOpacity = 0.32 + bass * 0.45;
            haloRef.current.style.transform = `scale(${haloScale.toFixed(3)})`;
            haloRef.current.style.opacity = haloOpacity.toFixed(3);
          }
        }
      }

      if (state.isPlaying || panelMounted) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (!isAudible || !panelMounted) {
        for (const el of waveformBarRefs.current) {
          if (el) el.style.transform = "";
        }
        if (haloRef.current) {
          haloRef.current.style.transform = "";
          haloRef.current.style.opacity = "";
        }
      }
    };
  }, [state.isPlaying, isAudible, panelMounted]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;

    if (track && typeof MediaMetadata !== "undefined") {
      ms.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: albumName,
      });
    }

    ms.playbackState = state.isPlaying ? "playing" : "paused";

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        ms.setActionHandler(action, handler);
      } catch {
        // ignore unsupported actions
      }
    };

    safeSetHandler("play", () => {
      if (!state.isPlaying) void musicPlayer.togglePlay();
    });
    safeSetHandler("pause", () => {
      if (state.isPlaying) void musicPlayer.togglePlay();
    });
    safeSetHandler("previoustrack", () => {
      void musicPlayer.previous(true);
    });
    safeSetHandler("nexttrack", () => {
      void musicPlayer.next(true);
    });
    safeSetHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        musicPlayer.seek(details.seekTime);
      }
    });

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("previoustrack", null);
      safeSetHandler("nexttrack", null);
      safeSetHandler("seekto", null);
    };
  }, [track, state.isPlaying, albumName]);

  const handleTogglePopover = () => {
    void musicPlayer.ensurePlayingFromHeaderClick();
    setIsOpen((prev) => !prev);
  };

  const handleQuickPlayPause = (e: React.MouseEvent) => {
    e.stopPropagation();
    void musicPlayer.togglePlay();
  };

  const waveformBars = useMemo(
    () => generateWaveformBars(track?.id ?? "initial-track"),
    [track?.id]
  );

  const displayTime = panelMounted ? smoothTime || state.currentTime : state.currentTime;
  const progressRatio =
    state.duration > 0 ? Math.min(1, Math.max(0, displayTime / state.duration)) : 0;

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = waveformRef.current;
      if (!el || state.duration <= 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      const targetTime = ratio * state.duration;
      setSmoothTime(targetTime);
      musicPlayer.seek(targetTime);
    },
    [state.duration]
  );

  const updateHoverFromClientX = useCallback(
    (clientX: number) => {
      const el = waveformRef.current;
      if (!el || state.duration <= 0) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      setHoverScrub({ ratio, time: ratio * state.duration });
    },
    [state.duration]
  );

  const handleWaveformPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (state.duration <= 0) return;
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
    updateHoverFromClientX(e.clientX);
  };

  const handleWaveformPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateHoverFromClientX(e.clientX);
    if (!isScrubbingRef.current) return;
    seekFromClientX(e.clientX);
  };

  const handleWaveformPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    isScrubbingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWaveformKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (state.duration <= 0) return;
    const step = 5;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      musicPlayer.seek(Math.min(state.duration, state.currentTime + step));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      musicPlayer.seek(Math.max(0, state.currentTime - step));
    } else if (e.key === "Home") {
      e.preventDefault();
      musicPlayer.seek(0);
    } else if (e.key === "End") {
      e.preventDefault();
      musicPlayer.seek(state.duration);
    }
  };

  const updateLockedHue = useCallback((nextHue: number) => {
    const normalized = ((Math.round(nextHue) % 360) + 360) % 360;
    const nextPref: HuePreference = { followTrack: false, lockedHue: normalized };
    setHuePref(nextPref);
    writeHuePreference(nextPref);
  }, []);

  const toggleFollowTrack = useCallback(() => {
    setHuePref((prev) => {
      const nextPref: HuePreference = {
        followTrack: !prev.followTrack,
        lockedHue: prev.followTrack ? activeHue : prev.lockedHue,
      };
      writeHuePreference(nextPref);
      return nextPref;
    });
  }, [activeHue]);

  const updateHueFromWheelPointer = useCallback(
    (clientX: number, clientY: number) => {
      const el = wheelRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      let deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      updateLockedHue(deg);
    },
    [updateLockedHue]
  );

  const handleWheelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    isDraggingWheelRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateHueFromWheelPointer(e.clientX, e.clientY);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingWheelRef.current) return;
    updateHueFromWheelPointer(e.clientX, e.clientY);
  };

  const handleWheelPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingWheelRef.current) return;
    isDraggingWheelRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleWheelKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      updateLockedHue(activeHue + 5);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      updateLockedHue(activeHue - 5);
    }
  };

  const volumePercent = state.muted ? 0 : Math.round(state.volume * 100);
  const statusLabel = state.muted
    ? "Muted"
    : state.awaitingGesture && !state.userPaused
    ? "Tap to Play"
    : state.isPlaying
    ? "Playing"
    : "Paused";

  const accentColor = "hsl(var(--h) 65% 68%)";
  const ringCircumference = 2 * Math.PI * 13;

  const wheelAngleRad = ((activeHue - 90) * Math.PI) / 180;
  const wheelRadius = 53;
  const handleX = 66 + Math.cos(wheelAngleRad) * wheelRadius;
  const handleY = 66 + Math.sin(wheelAngleRad) * wheelRadius;

  const alignClass =
    popoverAlign === "left" ? "left-0 origin-top-left" : "right-0 origin-top-right";

  const panelElement = panelMounted ? (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Music Player"
      style={
        {
          "--h": activeHue,
          backgroundColor: isMobile ? "rgba(12, 13, 16, 0.96)" : "rgba(12, 13, 16, 0.88)",
        } as React.CSSProperties
      }
      className={`${
        isMobile
          ? "fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[70] max-h-[calc(100dvh-4.5rem)] overflow-y-auto no-scrollbar origin-bottom"
          : `absolute ${alignClass} top-full mt-2 z-[70] w-[352px]`
      } font-body rounded-3xl border border-white/[0.1] backdrop-blur-xl shadow-2xl text-[#F5F1E8] overflow-x-hidden transition-all duration-200 ease-out motion-reduce:transition-none ${
        panelVisible ? "opacity-100 scale-100" : "opacity-0 scale-[0.96] pointer-events-none"
      }`}
    >
      <div
        className="flex w-[200%] transition-transform duration-[320ms] ease-out motion-reduce:transition-none"
        style={{
          transform: activeView === "player" ? "translateX(0%)" : "translateX(-50%)",
        }}
      >
        {/* VIEW 1: PLAYER */}
        <div
          className="w-1/2 p-4 flex flex-col gap-3.5"
          aria-hidden={activeView !== "player"}
        >
          {/* Turntable Cover Stage */}
          <div
            className="relative h-36 sm:h-[156px] w-full rounded-2xl overflow-hidden border border-white/[0.16] select-none flex items-center justify-between px-4"
            style={{
              background:
                "linear-gradient(135deg, hsl(var(--h) 92% 62%) 0%, hsl(calc(var(--h) + 26) 88% 50%) 55%, hsl(calc(var(--h) + 12) 84% 34%) 100%)",
            }}
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-tr from-black/45 via-black/10 to-transparent pointer-events-none"
            />
            <div className="relative z-10 flex flex-col justify-start h-full py-3.5 pr-2 min-w-0 flex-1">
              <p className="text-[16px] font-semibold leading-snug text-[#F5F1E8] truncate transition-all duration-300 motion-reduce:transition-none">
                {track?.title ?? "No Track Selected"}
              </p>
              <p className="text-xs text-[#F5F1E8]/70 truncate mt-0.5 transition-all duration-300 motion-reduce:transition-none">
                {track?.artist ?? "—"}
              </p>
            </div>

            <div className="relative shrink-0 flex items-center justify-center w-[112px] h-[112px] sm:w-[120px] sm:h-[120px]">
              <div
                ref={haloRef}
                aria-hidden="true"
                className="absolute inset-1 rounded-full blur-xl transition-opacity duration-300 pointer-events-none"
                style={{
                  backgroundColor: accentColor,
                  opacity: isAudible ? 0.35 : 0.14,
                }}
              />
              <VinylDisc
                sizePx={isMobile ? 100 : 108}
                spinning={isAudible}
                accentColor={accentColor}
                muted={state.muted}
              />
              <div
                aria-hidden="true"
                className="absolute -top-1 -right-1 w-10 h-14 pointer-events-none origin-[78%_16%] transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{
                  transform: isAudible ? "rotate(22deg)" : "rotate(-4deg)",
                }}
              >
                <span className="absolute right-1.5 top-1.5 w-3.5 h-3.5 rounded-full bg-[#2A2C32] border border-white/25 shadow" />
                <span className="absolute right-[11px] top-3 w-[2.5px] h-10 bg-gradient-to-b from-white/75 to-white/40 rounded-full origin-top rotate-[12deg]" />
                <span
                  className="absolute right-[15px] bottom-1.5 w-2.5 h-3.5 rounded-sm border border-white/25 rotate-[12deg]"
                  style={{ backgroundColor: accentColor }}
                />
              </div>
            </div>
          </div>

          {/* Live Audio-Reactive Waveform Scrubber */}
          <div className="relative flex flex-col gap-1.5">
            {hoverScrub && state.duration > 0 && (
              <div
                aria-hidden="true"
                className="absolute -top-6 -translate-x-1/2 px-1.5 py-0.5 rounded bg-black/85 border border-white/15 text-[10px] font-mono text-[#F5F1E8] tabular-nums pointer-events-none z-20"
                style={{ left: `${Math.min(94, Math.max(6, hoverScrub.ratio * 100))}%` }}
              >
                {formatDuration(hoverScrub.time)}
              </div>
            )}

            <div
              ref={waveformRef}
              role="slider"
              tabIndex={activeView === "player" ? 0 : -1}
              aria-label="Seek track position"
              aria-valuemin={0}
              aria-valuemax={Math.max(0, Math.round(state.duration))}
              aria-valuenow={Math.max(0, Math.round(displayTime))}
              aria-valuetext={`${formatDuration(displayTime)} of ${formatDuration(state.duration)}`}
              onPointerDown={handleWaveformPointerDown}
              onPointerMove={handleWaveformPointerMove}
              onPointerUp={handleWaveformPointerUp}
              onPointerCancel={handleWaveformPointerUp}
              onPointerLeave={() => {
                if (!isScrubbingRef.current) setHoverScrub(null);
              }}
              onKeyDown={handleWaveformKeyDown}
              className="h-11 w-full flex items-center gap-[1.5px] sm:gap-[2px] cursor-pointer touch-none select-none rounded-lg px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
            >
              {waveformBars.map((barHeight, idx) => {
                const barPos = (idx + 0.5) / WAVEFORM_BAR_COUNT;
                const isPlayed = state.duration > 0 && barPos <= progressRatio;
                return (
                  <span
                    key={idx}
                    ref={(el) => {
                      waveformBarRefs.current[idx] = el;
                    }}
                    className="flex-1 rounded-full transition-colors duration-100 origin-center will-change-transform"
                    style={{
                      height: `${barHeight}%`,
                      backgroundColor: isPlayed ? accentColor : "rgba(255, 255, 255, 0.18)",
                    }}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#F5F1E8]/55 tabular-nums px-0.5">
              <span>{formatDuration(displayTime)}</span>
              <span>{formatDuration(state.duration)}</span>
            </div>
          </div>

          {/* Transport Controls */}
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => musicPlayer.toggleShuffle()}
              aria-label="Toggle shuffle"
              aria-pressed={state.shuffle}
              className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#F5F1E8]/65 hover:text-[#F5F1E8] active:scale-[0.93] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
              style={state.shuffle ? { color: accentColor } : undefined}
            >
              <ArrowsShuffleIcon className="w-[18px] h-[18px]" />
              {state.shuffle && (
                <span
                  className="absolute bottom-1.5 w-1 h-1 rounded-full"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => void musicPlayer.previous(true)}
              aria-label="Previous track"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#F5F1E8]/80 hover:text-[#F5F1E8] active:scale-[0.93] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
            >
              <PlayerSkipBackIcon className="w-5 h-5" />
            </button>

            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => void musicPlayer.togglePlay()}
              aria-label={state.isPlaying ? "Pause" : "Play"}
              className="w-[58px] h-[58px] rounded-full bg-[#F5F1E8] text-[#0A0A0A] hover:bg-white inline-flex items-center justify-center active:scale-[0.93] motion-reduce:active:scale-100 transition-transform cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#141416]"
            >
              {state.isPlaying ? (
                <PlayerPauseIcon className="w-6 h-6" />
              ) : (
                <PlayerPlayIcon className="w-6 h-6 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => void musicPlayer.next(true)}
              aria-label="Next track"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#F5F1E8]/80 hover:text-[#F5F1E8] active:scale-[0.93] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
            >
              <PlayerSkipForwardIcon className="w-5 h-5" />
            </button>

            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => musicPlayer.toggleRepeatOne()}
              aria-label="Toggle repeat current track"
              aria-pressed={state.repeatOne}
              className="relative min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-[#F5F1E8]/65 hover:text-[#F5F1E8] active:scale-[0.93] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
              style={state.repeatOne ? { color: accentColor } : undefined}
            >
              <RepeatOnceIcon className="w-[18px] h-[18px]" />
              {state.repeatOne && (
                <span
                  className="absolute bottom-1.5 w-1 h-1 rounded-full"
                  style={{ backgroundColor: accentColor }}
                  aria-hidden="true"
                />
              )}
            </button>
          </div>

          {/* Bottom Row */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.07]">
            <div ref={wheelContainerRef} className="relative">
              <button
                type="button"
                tabIndex={activeView === "player" ? 0 : -1}
                onClick={() => setWheelOpen((prev) => !prev)}
                aria-label="Choose player colour"
                aria-expanded={wheelOpen}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] active:scale-[0.93] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
              >
                <span
                  className="w-5 h-5 rounded-full relative flex items-center justify-center"
                  style={{
                    background:
                      "conic-gradient(from 0deg, hsl(0 65% 58%), hsl(60 65% 58%), hsl(120 65% 58%), hsl(180 65% 58%), hsl(240 65% 58%), hsl(300 65% 58%), hsl(360 65% 58%))",
                  }}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/40"
                    style={{ backgroundColor: accentColor }}
                  />
                </span>
              </button>

              {wheelOpen && (
                <div
                  role="dialog"
                  aria-label="Accent colour picker"
                  className="absolute left-0 bottom-full mb-2.5 z-30 p-3.5 rounded-2xl border border-white/[0.12] bg-[#131416]/95 backdrop-blur-xl shadow-2xl flex flex-col items-center gap-3 w-[176px]"
                >
                  <div
                    ref={wheelRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Player accent hue"
                    aria-valuemin={0}
                    aria-valuemax={360}
                    aria-valuenow={Math.round(activeHue)}
                    onPointerDown={handleWheelPointerDown}
                    onPointerMove={handleWheelPointerMove}
                    onPointerUp={handleWheelPointerUp}
                    onPointerCancel={handleWheelPointerUp}
                    onKeyDown={handleWheelKeyDown}
                    className="relative w-[132px] h-[132px] rounded-full cursor-pointer touch-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
                  >
                    <div
                      className="w-full h-full rounded-full"
                      style={{
                        background:
                          "conic-gradient(from 0deg, hsl(0 65% 58%), hsl(60 65% 58%), hsl(120 65% 58%), hsl(180 65% 58%), hsl(240 65% 58%), hsl(300 65% 58%), hsl(360 65% 58%))",
                        WebkitMaskImage: "radial-gradient(circle, transparent 41px, black 42px)",
                        maskImage: "radial-gradient(circle, transparent 41px, black 42px)",
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border border-white/20"
                      style={{ backgroundColor: accentColor }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-white shadow-md pointer-events-none"
                      style={{
                        left: `${handleX}px`,
                        top: `${handleY}px`,
                        backgroundColor: accentColor,
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={huePref.followTrack}
                    onClick={toggleFollowTrack}
                    className="w-full flex items-center justify-between gap-2 px-2 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] text-xs text-[#F5F1E8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
                  >
                    <span>Follow track</span>
                    <span
                      className={`w-8 h-4.5 rounded-full p-0.5 transition-colors flex items-center ${
                        huePref.followTrack ? "justify-end" : "justify-start bg-white/20"
                      }`}
                      style={huePref.followTrack ? { backgroundColor: accentColor } : undefined}
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-[#0A0A0A]" />
                    </span>
                  </button>
                </div>
              )}
            </div>

            <div className="hidden [@media(hover:hover)_and_(pointer:fine)]:flex items-center justify-center gap-1 flex-1 min-w-0">
              <button
                type="button"
                tabIndex={activeView === "player" ? 0 : -1}
                onClick={() => musicPlayer.toggleMute()}
                aria-label={state.muted ? "Unmute" : "Mute"}
                className="w-8 h-8 shrink-0 inline-flex items-center justify-center rounded-lg text-[#F5F1E8]/70 hover:text-[#F5F1E8] active:scale-[0.94] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
              >
                {state.muted || state.volume === 0 ? (
                  <VolumeOffIcon className="w-4 h-4" />
                ) : (
                  <VolumeIcon className="w-4 h-4" />
                )}
              </button>
              <WakeSlider
                bars={15}
                barHeight={14}
                compact
                tabIndex={activeView === "player" ? 0 : -1}
                value={volumePercent}
                onChange={(v) => musicPlayer.setVolume(v / 100)}
                ariaLabel="Volume"
              />
            </div>

            <button
              type="button"
              tabIndex={activeView === "player" ? 0 : -1}
              onClick={() => setActiveView("playlist")}
              aria-label={`Open playlist (${state.playlist.length} tracks)`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.08] text-xs font-medium text-[#F5F1E8] active:scale-[0.95] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
            >
              <span>Playlist</span>
              <span
                className="px-1.5 py-0.5 rounded-full text-[11px] leading-none font-semibold text-[#0A0A0A]"
                style={{ backgroundColor: accentColor }}
              >
                {state.playlist.length}
              </span>
            </button>
          </div>
        </div>

        {/* VIEW 2: PLAYLIST */}
        <div
          className="w-1/2 p-4 flex flex-col gap-3"
          aria-hidden={activeView !== "playlist"}
        >
          <div className="flex items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                tabIndex={activeView === "playlist" ? 0 : -1}
                onClick={() => setActiveView("player")}
                aria-label="Back to player"
                className="w-9 h-9 -ml-1 inline-flex items-center justify-center rounded-xl text-[#F5F1E8]/75 hover:text-[#F5F1E8] hover:bg-white/[0.07] active:scale-[0.94] motion-reduce:active:scale-100 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-[#F5F1E8] leading-tight">Playlist</h2>
                <p className="text-[11px] text-[#F5F1E8]/55">{state.playlist.length} tracks</p>
              </div>
            </div>

            <button
              type="button"
              tabIndex={activeView === "playlist" ? 0 : -1}
              onClick={() => void musicPlayer.playRandomNow()}
              className="px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.08] text-xs font-medium text-[#F5F1E8] active:scale-[0.95] motion-reduce:active:scale-100 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
            >
              Play random
            </button>
          </div>

          <div
            ref={playlistScrollRef}
            className="relative max-h-[42dvh] sm:max-h-[268px] overflow-y-auto no-scrollbar flex flex-col gap-1 pr-0.5"
          >
            {state.playlist.map((item, idx) => {
              const isActive = track?.id === item.id;
              const itemHue = getTrackBaseHue(item.id, idx);
              const itemAccent = `hsl(${itemHue} 65% 68%)`;
              const knownDuration =
                isActive && state.duration > 0
                  ? formatDuration(state.duration)
                  : cachedDurations[item.id]
                  ? formatDuration(cachedDurations[item.id])
                  : "--:--";

              return (
                <button
                  key={item.id}
                  ref={isActive ? activePlaylistItemRef : undefined}
                  type="button"
                  tabIndex={activeView === "playlist" ? 0 : -1}
                  onClick={() => void musicPlayer.selectTrack(item.id)}
                  className={`w-full flex items-center gap-3 p-2 rounded-2xl text-left transition-colors active:scale-[0.98] motion-reduce:active:scale-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)] ${
                    isActive ? "bg-white/[0.09]" : "hover:bg-white/[0.04]"
                  }`}
                >
                  <div
                    className="relative w-10 h-10 rounded-xl shrink-0 overflow-hidden border border-white/10 flex items-center justify-center"
                    style={{
                      background: `linear-gradient(160deg, hsl(${itemHue} 32% 24%), hsl(${itemHue} 28% 11%))`,
                    }}
                  >
                    <VinylDisc
                      sizePx={28}
                      spinning={isActive && isAudible}
                      accentColor={itemAccent}
                      labelSize="sm"
                    />
                    {isActive && isAudible && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                        <EqualizerBars
                          active={true}
                          colorClass="bg-[hsl(var(--h)_65%_68%)]"
                          heightClass="h-3"
                        />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="text-[13px] font-medium truncate"
                      style={isActive ? { color: accentColor } : undefined}
                    >
                      {item.title}
                    </p>
                    <p className="text-[11px] text-[#F5F1E8]/55 truncate">by {item.artist}</p>
                  </div>

                  <span className="text-[11px] text-[#F5F1E8]/45 tabular-nums shrink-0">
                    {knownDuration}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div
      ref={containerRef}
      style={{ "--h": activeHue } as React.CSSProperties}
      className={`relative flex items-center font-body${className ? ` ${className}` : ""}`}
    >
      {/* Closed State: Kinetic Mini-Player Pill */}
      <div
        role="group"
        aria-label="Music player controls"
        className={`relative inline-flex items-center gap-1.5 h-9 sm:h-10 pl-1 pr-2 sm:pr-2.5 rounded-full border transition-all duration-150 ${
          isOpen
            ? "bg-white/[0.1] border-white/25 text-[#F5F1E8]"
            : isAudible
            ? "bg-[#141416]/95 hover:bg-[#1C1C20] border-white/[0.14] text-[#F5F1E8]"
            : "bg-[#141416]/95 hover:bg-[#1C1C20] border-[#262626] hover:border-[#363636] text-[#8A8882] hover:text-[#F5F1E8]"
        }`}
      >
        <button
          type="button"
          onClick={handleQuickPlayPause}
          aria-label={state.isPlaying ? "Pause music" : "Play music"}
          title={state.isPlaying ? "Pause" : "Play"}
          className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-[0.92] motion-reduce:active:scale-100 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)]"
        >
          <svg
            className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
            viewBox="0 0 30 30"
            aria-hidden="true"
          >
            <circle
              cx="15"
              cy="15"
              r="13"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1.75"
            />
            <circle
              ref={miniRingRef}
              cx="15"
              cy="15"
              r="13"
              fill="none"
              stroke={accentColor}
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringCircumference}
            />
          </svg>

          <VinylDisc
            sizePx={22}
            spinning={isAudible}
            accentColor={accentColor}
            muted={state.muted}
            labelSize="sm"
          />

          {!isAudible && (
            <span className="absolute inset-0 rounded-full bg-black/35 flex items-center justify-center pointer-events-none">
              <PlayerPlayIcon className="w-2.5 h-2.5 text-[#F5F1E8] ml-0.5" />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleTogglePopover}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={
            track
              ? `Open music player (${statusLabel}: ${track.title} by ${track.artist})`
              : "Open music player"
          }
          title={track ? `${statusLabel}: ${track.title} — ${track.artist}` : "Music Player"}
          className="inline-flex items-center gap-1.5 min-w-0 h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--h)_65%_68%)] rounded-full"
        >
          <EqualizerBars
            active={isAudible}
            colorClass="bg-[hsl(var(--h)_65%_68%)]"
            heightClass="h-3"
          />
          <svg
            className={`w-3.5 h-3.5 opacity-60 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>

      {!isMobile && panelElement}
      {isMobile &&
        panelMounted &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              aria-hidden="true"
              onClick={() => setIsOpen(false)}
              className={`fixed inset-0 z-[69] bg-black/50 backdrop-blur-[2px] transition-opacity duration-200 motion-reduce:transition-none ${
                panelVisible ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
            {panelElement}
          </>,
          document.body
        )}
    </div>
  );
}

export default MusicPlayerWaveform;
