import { useEffect, useRef, useState } from "react";

/* DevSnips React — RouteTransitionShowcase
 * 7 route transitions with delay slider, light/dark mode, and opposite-polarity Curtain Sweep.
 */

function IconArrowRight({ size = 16, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function IconPlay({ size = 14, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

const ROUTE_KEYS = ["home", "work", "lab"];
type RouteKey = typeof ROUTE_KEYS[number];

const ROUTES = {
  home,
  work,
  lab,
};

const TRANSITION_MODES = [
  { id: "blinds", label: "5-Column Blinds" },
  { id: "curtain", label: "Curtain Sweep" },
  { id: "depth", label: "Depth Push" },
  { id: "portal", label: "Diamond Portal" },
  { id: "iris", label: "Iris Circle" },
  { id: "slide", label: "Vertical Slide" },
  { id: "flip", label: "3D Flip" },
];

function RouteView({ route, onNext }) {
  return (
    <div className="p-6 flex-1 h-full bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] flex flex-col justify-between gap-5">
      <div>
        <div className="flex justify-between items-center gap-3">
          <span className="mono text-[11px] text-[var(--ds-color-accent)] font-semibold">
            {route.tag}
          </span>
          <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
            {route.path}
          </span>
        </div>
        <h3 className="text-[24px] font-bold mt-1.5 tracking-[-0.02em] text-[var(--ds-color-foreground)]">
          {route.title}
        </h3>
        <p className="text-[13px] text-[var(--ds-color-muted-foreground)] mt-1.5 max-w-[480px] leading-[1.55]">
          {route.summary}
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2.5">
        {route.cards.map((c) => (
          <button
            key={c}
            type="button"
            onClick={onNext}
            className="mono px-3.5 py-3 rounded-[8px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)] text-[12px] text-left flex items-center justify-between gap-1.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            <span>{c}</span>
            <span className="text-[var(--ds-color-accent)] inline-flex">
              <IconArrowRight size={12} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function RouteTransitionShowcase({ delay = 0, className }: RouteTransitionShowcaseProps = {}) {
  const [routeKey, setRouteKey] = useState("home");
  const [outgoingKey, setOutgoingKey] = useState(null);
  const [mode, setMode] = useState("curtain");
  const [phase, setPhase] = useState("idle");
  const [pendingRoute, setPendingRoute] = useState(null);
  const [animKey, setAnimKey] = useState(0);
  const [animDelay, setAnimDelay] = useState(delay);
  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute("data-theme") === "dark");
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const check = () => setIsDark(document.documentElement.getAttribute("data-theme") === "dark");
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    return () => { timersRef.current.forEach(clearTimeout); };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  const getNextRouteKey = (fromKey: RouteKey = routeKey): RouteKey => {
    const idx = ROUTE_KEYS.indexOf(fromKey);
    return ROUTE_KEYS[(idx + 1) % ROUTE_KEYS.length];
  };

  const navigateTo = (targetKey, overrideMode = mode) => {
    if (targetKey === routeKey) return;
    clearTimers();

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setOutgoingKey(null);
      setPendingRoute(null);
      setPhase("idle");
      setRouteKey(targetKey);
      return;
    }

    const startTransition = () => {
      setAnimKey((k) => k + 1);
      if (overrideMode === "depth" || overrideMode === "flip") {
        setOutgoingKey(routeKey);
        setPendingRoute(targetKey);
        setRouteKey(targetKey);
        setPhase("revealing");
        const t = setTimeout(() => {
          setPhase("idle");
          setOutgoingKey(null);
          setPendingRoute(null);
        }, 480);
        timersRef.current.push(t);
        return;
      }

      setPendingRoute(targetKey);
      setPhase("covering");
      const switchDelay = overrideMode === "blinds" ? 380 : 330;
      const t1 = setTimeout(() => {
        setRouteKey(targetKey);
        setPhase("revealing");
        const t2 = setTimeout(() => {
          setPhase("idle");
          setPendingRoute(null);
        }, 420);
        timersRef.current.push(t2);
      }, switchDelay);
      timersRef.current.push(t1);
    };

    if (animDelay > 0) {
      const td = setTimeout(startTransition, animDelay);
      timersRef.current.push(td);
    } else {
      startTransition();
    }
  };

  const handleSelectMode = (nextMode) => {
    setMode(nextMode);
    navigateTo(getNextRouteKey(routeKey), nextMode);
  };

  return (
    <div className={`flex flex-col gap-3.5 ${className ?? ""}`}>
      <style>{`
        @keyframes rts-blind-in { from { transform: scaleY(0); transform-origin: top; } to { transform: scaleY(1); transform-origin: top; } }
        @keyframes rts-blind-out { from { transform: scaleY(1); transform-origin: bottom; } to { transform: scaleY(0); transform-origin: bottom; } }
        @keyframes rts-curtain-in { from { transform: translateX(-100%); } to { transform: translateX(0%); } }
        @keyframes rts-curtain-out { from { transform: translateX(0%); } to { transform: translateX(100%); } }
        @keyframes rts-slide-in { from { transform: translateY(100%); } to { transform: translateY(0%); } }
        @keyframes rts-slide-out { from { transform: translateY(0%); } to { transform: translateY(-100%); } }
        @keyframes rts-iris-in { from { clip-path: circle(0% at 50% 50%); } to { clip-path: circle(120% at 50% 50%); } }
        @keyframes rts-iris-out { from { clip-path: circle(120% at 50% 50%); } to { clip-path: circle(0% at 50% 50%); } }
        @keyframes rts-portal-in { from { clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%); } to { clip-path: polygon(50% -65%, 165% 50%, 50% 165%, -65% 50%); } }
        @keyframes rts-portal-out { from { clip-path: polygon(50% -65%, 165% 50%, 50% 165%, -65% 50%); opacity: 1; } to { clip-path: polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%); opacity: 0; } }
        @keyframes rts-depth-old { from { transform: translateX(0) scale(1); opacity: 1; } to { transform: translateX(-24%) scale(0.91); opacity: 0.25; } }
        @keyframes rts-depth-new { from { transform: translateX(100%); box-shadow: -24px 0 48px rgba(0, 0, 0, 0.35); } to { transform: translateX(0); box-shadow: none; } }
        @keyframes rts-flip-old { from { transform: perspective(900px) rotateY(0deg); opacity: 1; } to { transform: perspective(900px) rotateY(-90deg); opacity: 0; } }
        @keyframes rts-flip-new { from { transform: perspective(900px) rotateY(90deg); opacity: 0; } to { transform: perspective(900px) rotateY(0deg); opacity: 1; } }
      `}</style>

      <div className="flex justify-between items-center flex-wrap gap-2">
        <div className="flex gap-1.5 flex-wrap">
          {TRANSITION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className={`mono px-2.5 py-1.5 text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                mode === m.id
                  ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]"
                  : "border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-muted-foreground)]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <label className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--ds-color-muted-foreground)]">
            Delay {animDelay}ms
            <input
              type="range"
              min={0}
              max={1000}
              step={50}
              value={animDelay}
              onChange={(e) => setAnimDelay(Number(e.target.value))}
              className="w-[80px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
            />
          </label>
          <button
            type="button"
            onClick={() => navigateTo(getNextRouteKey(routeKey))}
            className="mono px-3 py-1.5 text-[11px] rounded-[6px] border border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)] inline-flex items-center gap-1.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
          >
            <IconPlay size={11} />
            Next Route
          </button>
        </div>
      </div>

      <div className="relative rounded-[12px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface)] overflow-hidden min-h-[284px] flex flex-col">
        <div className="px-4 py-2.5 border-b border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] flex items-center justify-between flex-wrap gap-2 z-10">
          <span className="mono text-[11px] text-[var(--ds-color-accent)] font-semibold">
            MINI ROUTER // {ROUTES[routeKey].path}
          </span>
          <div className="flex gap-1.5 flex-wrap">
            {ROUTE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => navigateTo(key)}
                className={`mono px-2.5 py-[5px] text-[11px] rounded-[6px] border transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)] ${
                  routeKey === key
                    ? "border-[var(--ds-color-accent)] bg-[var(--ds-color-accent-soft)] text-[var(--ds-color-foreground)]"
                    : "border-[var(--ds-color-border)] bg-transparent text-[var(--ds-color-muted-foreground)]"
                }`}
              >
                {ROUTES[key].path}
              </button>
            ))}
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden grid">
          {(mode === "depth" || mode === "flip") && phase !== "idle" && outgoingKey ? (
            <>
              <div
                key={`out-${animKey}`}
                className="[grid-area:1/1] z-[1] pointer-events-none motion-reduce:animate-none"
                style={{
                  animation: `${mode === "flip" ? "rts-flip-old" : "rts-depth-old"} 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                }}
              >
                <RouteView route={ROUTES[outgoingKey]} onNext={() => {}} />
              </div>
              <div
                key={`in-${animKey}`}
                className="[grid-area:1/1] z-[2] motion-reduce:animate-none"
                style={{
                  animation: `${mode === "flip" ? "rts-flip-new" : "rts-depth-new"} 460ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                }}
              >
                <RouteView route={ROUTES[routeKey]} onNext={() => navigateTo(getNextRouteKey(routeKey))} />
              </div>
            </>
          ) : (
            <div className="[grid-area:1/1]">
              <RouteView route={ROUTES[routeKey]} onNext={() => navigateTo(getNextRouteKey(routeKey))} />
            </div>
          )}

          {phase !== "idle" && mode === "blinds" && (
            <div key={`blinds-${animKey}-${phase}`} className="absolute inset-0 grid grid-cols-5 pointer-events-none z-20">
              {[0, 1, 2, 3, 4].map((col) => (
                <div
                  key={col}
                  className="bg-[var(--ds-color-accent)] motion-reduce:animate-none"
                  style={{ animation: `${phase === "covering" ? "rts-blind-in" : "rts-blind-out"} 260ms ${col * 36}ms cubic-bezier(0.77, 0, 0.175, 1) both` }}
                />
              ))}
            </div>
          )}

          {phase !== "idle" && mode === "curtain" && (
            <div
              key={`curtain-${animKey}-${phase}`}
              className="absolute inset-0 bg-[var(--ds-color-foreground)] text-[var(--ds-color-surface)] border-x-[3px] border-[var(--ds-color-accent)] grid place-items-center pointer-events-none z-20 motion-reduce:animate-none"
              style={{
                animation: `${phase === "covering" ? "rts-curtain-in" : "rts-curtain-out"} 320ms cubic-bezier(0.77, 0, 0.175, 1) both`,
              }}
            >
              <span className="mono text-[14px] font-bold text-[var(--ds-color-surface)] tracking-[0.14em]">
                NAVIGATING → {ROUTES[pendingRoute || routeKey].path.toUpperCase()}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "slide" && (
            <div
              key={`slide-${animKey}-${phase}`}
              className="absolute inset-0 bg-[var(--ds-color-primary)] text-[var(--ds-color-primary-foreground)] grid place-items-center pointer-events-none z-20 motion-reduce:animate-none"
              style={{
                animation: `${phase === "covering" ? "rts-slide-in" : "rts-slide-out"} 320ms cubic-bezier(0.77, 0, 0.175, 1) both`,
              }}
            >
              <span className="mono text-[13px] font-bold tracking-[0.12em]">
                {ROUTES[pendingRoute || routeKey].tag}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "iris" && (
            <div
              key={`iris-${animKey}-${phase}`}
              className="absolute inset-0 bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-foreground)] grid place-items-center pointer-events-none z-20 motion-reduce:animate-none"
              style={{
                animation: `${phase === "covering" ? "rts-iris-in" : "rts-iris-out"} 330ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              }}
            >
              <span className="mono text-[12px] font-bold tracking-[0.12em]">
                {ROUTES[pendingRoute || routeKey].tag}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "portal" && (
            <div
              key={`portal-${animKey}-${phase}`}
              className="absolute inset-0 bg-[var(--ds-color-accent)] text-[var(--ds-color-accent-foreground)] grid place-items-center pointer-events-none z-20 motion-reduce:animate-none"
              style={{
                animation: `${phase === "covering" ? "rts-portal-in" : "rts-portal-out"} 330ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              }}
            >
              <span className="mono text-[12px] font-bold tracking-[0.12em]">
                {ROUTES[pendingRoute || routeKey].tag}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default RouteTransitionShowcase;
