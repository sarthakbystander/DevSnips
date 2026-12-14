import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type ToastType = "reward" | "buff" | "debuff" | "info" | "win" | "warning";
export type EmotionType = "bounce" | "wiggle" | "surprise" | "nod" | "happy" | "thinking";
export type ToastPosition = "top-right" | "bottom-right" | "top-left" | "bottom-left";

export interface ToastItem {
  id: string;
  message: string;
  title?: string;
  type?: ToastType;
  duration?: number;
  emotion?: EmotionType;
  avatarSrc?: string;
  accentColor?: string;
  glowColor?: string;
}

export interface ToastOptions {
  title?: string;
  type?: ToastType;
  duration?: number;
  emotion?: EmotionType;
  avatarSrc?: string;
  accentColor?: string;
  glowColor?: string;
}

const TOAST_EVENT = "devsnips:avatar-toast";

/** Dispatch an avatar toast notification from anywhere in the app. */
export function showToast(message: string, options?: ToastOptions): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ToastItem>(TOAST_EVENT, {
      detail: {
        id: Math.random().toString(36).substring(2, 9),
        message,
        title: options?.title,
        type: options?.type ?? "info",
        duration: options?.duration ?? 3500,
        emotion: options?.emotion,
        avatarSrc: options?.avatarSrc,
        accentColor: options?.accentColor,
        glowColor: options?.glowColor,
      },
    })
  );
}

const emotionVariants = {
  idle: { y: 0, rotate: 0, scale: 1 },
  bounce: {
    y: [0, -6, 2, -3, 0],
    scale: [1, 1.08, 0.98, 1],
    transition: { duration: 0.45, ease: "easeOut" },
  },
  wiggle: {
    rotate: [0, -9, 9, -5, 5, 0],
    transition: { duration: 0.5, ease: "easeInOut" },
  },
  surprise: {
    scale: [1, 1.2, 0.95, 1.05, 1],
    transition: { duration: 0.45, ease: "easeOut" },
  },
  nod: {
    y: [0, 4, -2, 3, 0],
    transition: { duration: 0.4, ease: "easeInOut" },
  },
  happy: {
    y: [0, -5, 0, -4, 0],
    rotate: [0, 6, -6, 0],
    transition: { duration: 0.5, ease: "easeOut" },
  },
  thinking: {
    rotate: [0, 12, 10, 0],
    scale: [1, 0.96, 1],
    transition: { duration: 0.6, ease: "easeInOut" },
  },
};

function parseText(text: string, accentColor?: string) {
  const regex = /(\*\*.*?\*\*|\*.*?\*|==.*?==|`.*?`)/g;
  return text.split(regex).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-[var(--ds-color-foreground,#FFFFFF)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={index} className="italic text-[var(--ds-color-muted-foreground,#D4D4D8)]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("==") && part.endsWith("==")) {
      return (
        <span
          key={index}
          className="font-medium text-[#8B5CF6]"
          style={accentColor ? { color: accentColor } : undefined}
        >
          {part.slice(2, -2)}
        </span>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={index}
          className="inline-flex items-center rounded-md border border-[var(--ds-color-border-strong,#3F3F46)] bg-[var(--ds-color-surface-subtle,rgba(0,0,0,0.28))] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--ds-color-foreground,#E5DFD5)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function getTypeMeta(type: ToastType = "info", explicitEmotion?: EmotionType) {
  switch (type) {
    case "win":
      return { defaultTitle: "Victory!", defaultEmotion: explicitEmotion ?? "happy", color: "#F59E0B" };
    case "reward":
      return { defaultTitle: "Reward Unlocked", defaultEmotion: explicitEmotion ?? "bounce", color: "#8B5CF6" };
    case "buff":
      return { defaultTitle: "Buff Active", defaultEmotion: explicitEmotion ?? "bounce", color: "#10B981" };
    case "warning":
      return { defaultTitle: "Warning", defaultEmotion: explicitEmotion ?? "wiggle", color: "#F43F5E" };
    case "debuff":
      return { defaultTitle: "Debuff Applied", defaultEmotion: explicitEmotion ?? "surprise", color: "#EF4444" };
    case "info":
    default:
      return { defaultTitle: "Notice", defaultEmotion: explicitEmotion ?? "nod", color: "#0EA5E9" };
  }
}

interface ToastCardProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
  avatarSrc?: string;
  fallbackInitial?: string;
  defaultAccentColor?: string;
  defaultGlowColor?: string;
}

function ToastCard({
  toast,
  onDismiss,
  avatarSrc,
  fallbackInitial = "!",
  defaultAccentColor,
  defaultGlowColor,
}: ToastCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const meta = getTypeMeta(toast.type, toast.emotion);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionType | "idle">(meta.defaultEmotion);
  const duration = Math.max(1500, Math.min(toast.duration ?? 3500, 10000));
  const startTimeRef = useRef<number>(Date.now());
  const remainingTimeRef = useRef<number>(duration);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setCurrentEmotion("idle");
      return;
    }
    setCurrentEmotion(meta.defaultEmotion);
    const midWave = setTimeout(() => {
      const altEmotions: EmotionType[] = ["wiggle", "bounce", "nod"];
      setCurrentEmotion(altEmotions[Math.floor(Math.random() * altEmotions.length)]);
      setTimeout(() => setCurrentEmotion("idle"), 600);
    }, Math.min(duration * 0.4, 2000));
    return () => clearTimeout(midWave);
  }, [meta.defaultEmotion, duration, prefersReducedMotion]);

  useEffect(() => {
    if (isPaused) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }

    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => onDismiss(toast.id), remainingTimeRef.current);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isPaused, toast.id, onDismiss]);

  const resolvedAvatar = toast.avatarSrc || avatarSrc;
  const accent = toast.accentColor || defaultAccentColor || meta.color;
  const glow = toast.glowColor || defaultGlowColor || accent;

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 40, scale: 0.94 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
      exit={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, x: 50, scale: 0.92, transition: { duration: 0.18, ease: "easeIn" } }
      }
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={() => onDismiss(toast.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
          e.preventDefault();
          onDismiss(toast.id);
        }
      }}
      onMouseEnter={() => {
        setIsPaused(true);
        const elapsed = Date.now() - startTimeRef.current;
        remainingTimeRef.current = Math.max(0, remainingTimeRef.current - elapsed);
        if (!prefersReducedMotion) setCurrentEmotion("wiggle");
      }}
      onMouseLeave={() => setIsPaused(false)}
      tabIndex={0}
      role="alert"
      aria-live="polite"
      style={{
        borderColor: `${accent}55`,
        boxShadow: `0 12px 30px -8px ${glow}55, 0 2px 6px rgba(0, 0, 0, 0.12)`,
      }}
      className="group relative flex cursor-pointer select-none items-start gap-2.5 sm:gap-3 rounded-xl sm:rounded-2xl bg-[var(--ds-color-surface,#1A1A1E)]/95 p-2.5 sm:p-3 pr-3 sm:pr-4 text-[var(--ds-color-foreground,#F5F1E8)] border transition-transform motion-reduce:transition-none hover:scale-[1.01] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring,#8B5CF6)] overflow-hidden max-w-[340px] sm:max-w-md w-full backdrop-blur-md"
      title="Click to dismiss"
    >
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[var(--ds-color-border,rgba(255,255,255,0.08))] overflow-hidden">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: isPaused ? undefined : "0%" }}
          transition={{ duration: remainingTimeRef.current / 1000, ease: "linear" }}
          className="h-full"
          style={{ backgroundColor: accent }}
        />
      </div>

      <div className="relative shrink-0 flex items-center justify-center mt-0.5">
        <motion.div
          variants={emotionVariants}
          animate={prefersReducedMotion ? "idle" : currentEmotion}
          className="relative flex items-center justify-center rounded-full"
        >
          {resolvedAvatar ? (
            <img
              src={resolvedAvatar}
              alt=""
              width={36}
              height={36}
              className="h-8 w-8 sm:h-11 sm:w-11 rounded-full object-cover select-none pointer-events-none ring-1 sm:ring-2 ring-[var(--ds-color-border,rgba(255,255,255,0.12))] shadow-md"
            />
          ) : (
            <div className="h-8 w-8 sm:h-11 sm:w-11 rounded-full bg-[var(--ds-color-surface-subtle,#141416)] flex items-center justify-center border border-[var(--ds-color-border,rgba(255,255,255,0.15))] text-xs font-mono font-bold text-[var(--ds-color-foreground,#D4D4D8)] shadow-md">
              {fallbackInitial}
            </div>
          )}
        </motion.div>
      </div>

      <div className="flex-1 flex flex-col min-w-0 pr-1 sm:pr-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border"
            style={{
              borderColor: `${accent}66`,
              backgroundColor: `${accent}1F`,
              color: accent,
            }}
          >
            {toast.title || meta.defaultTitle}
          </span>
          <span className="text-[9px] sm:text-[10px] text-[var(--ds-color-muted-foreground,#A1A1AA)] font-mono ml-auto opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
            tap to close ✕
          </span>
        </div>

        <div className="mt-1 text-xs sm:text-sm text-[var(--ds-color-foreground,#F5F1E8)] leading-snug sm:leading-relaxed break-words">
          {parseText(toast.message, accent)}
        </div>
      </div>
    </motion.div>
  );
}

export interface ToastContainerProps {
  /** Default avatar image URL for all toasts */
  avatarSrc?: string;
  /** Initial shown when no avatarSrc is provided */
  fallbackInitial?: string;
  /** Default auto-dismiss duration in ms */
  defaultDuration?: number;
  /** Maximum concurrent toasts displayed */
  maxToasts?: number;
  /** Viewport corner placement */
  position?: ToastPosition;
  /** Optional custom accent hex color (border, badge, timer) */
  accentColor?: string;
  /** Optional custom underglow hex color (box-shadow) */
  glowColor?: string;
}

const POSITION_CLASSES: Record<ToastPosition, string> = {
  "top-right": "top-16 right-3 left-3 sm:left-auto sm:top-16 sm:right-6 items-end",
  "bottom-right": "bottom-4 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 items-end",
  "top-left": "top-16 left-3 right-3 sm:right-auto sm:top-16 sm:left-6 items-start",
  "bottom-left": "bottom-4 left-3 right-3 sm:right-auto sm:bottom-6 sm:left-6 items-start",
};

export function ToastContainer({
  avatarSrc,
  fallbackInitial = "!",
  defaultDuration = 3500,
  maxToasts = 2,
  position = "top-right",
  accentColor,
  glowColor,
}: ToastContainerProps) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const handleToastEvent = (e: Event) => {
      const customEvent = e as CustomEvent<ToastItem>;
      if (!customEvent.detail) return;

      const newToast: ToastItem = {
        ...customEvent.detail,
        id: customEvent.detail.id || Math.random().toString(36).substring(2, 9),
        duration: customEvent.detail.duration ?? defaultDuration,
      };

      setToasts((prev) => [newToast, ...prev].slice(0, maxToasts));
    };

    window.addEventListener(TOAST_EVENT, handleToastEvent);
    return () => window.removeEventListener(TOAST_EVENT, handleToastEvent);
  }, [defaultDuration, maxToasts]);

  const alignClass = position.endsWith("left") ? "justify-start" : "justify-end";

  return (
    <div
      role="region"
      aria-label="Notifications"
      className={`fixed z-[999] flex flex-col gap-2.5 sm:gap-3 pointer-events-none sm:max-w-md ${POSITION_CLASSES[position]}`}
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className={`pointer-events-auto w-full flex ${alignClass}`}>
            <ToastCard
              toast={toast}
              onDismiss={removeToast}
              avatarSrc={avatarSrc}
              fallbackInitial={fallbackInitial}
              defaultAccentColor={accentColor}
              defaultGlowColor={glowColor}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default ToastContainer;
