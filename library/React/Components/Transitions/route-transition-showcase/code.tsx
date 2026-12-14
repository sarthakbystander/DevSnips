import { useEffect, useRef, useState } from "react";

/* DevSnips React — RouteTransitionShowcase
 * 7 route transitions with delay slider, light/dark mode, and opposite-polarity Curtain Sweep.
 */

export interface RouteTransitionShowcaseProps {
  delay?: number;
  className?: string;
}

function IconArrowRight({ size = 16, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function IconPlay({ size = 14, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <polygon points="6 4 20 12 6 20 6 4" />
    </svg>
  );
}

const ROUTE_KEYS = ["home", "work", "lab"] as const;
type RouteKey = typeof ROUTE_KEYS[number];

const ROUTES: Record<RouteKey, { path: string; tag: string; title: string; summary: string; cards: string[] }> = {
  home: {
    path: "/index",
    tag: "ROUTE 01",
    title: "Editorial Index",
    summary: "Primary landing view. Pick any transition mode above or click a card to switch routes.",
    cards: ["Architecture", "Tokens", "Motion Specs"],
  },
  work: {
    path: "/work/koozy",
    tag: "ROUTE 02",
    title: "Case Study // Koozy",
    summary: "Real-time multiplayer platform. Route switches animate across the full viewport frame.",
    cards: ["WebSockets", "Realtime Sync", "60fps UI"],
  },
  lab: {
    path: "/lab/benchmarks",
    tag: "ROUTE 03",
    title: "Lab Benchmarks",
    summary: "Zero runtime dependencies. Pure CSS clip-paths, blinds, and GPU compositor transforms.",
    cards: ["0kb Bundle", "Reduced Motion", "Keyboard Ready"],
  },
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

function RouteView({ route, onNext }: { route: typeof ROUTES[RouteKey]; onNext: () => void }) {
  return (
    <div
      style={{
        padding: 24,
        flex: 1,
        height: "100%",
        background: "var(--ds-color-surface)",
        color: "var(--ds-color-foreground)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 20,
      }}
    >
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
          <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)", fontWeight: 600 }}>
            {route.tag}
          </span>
          <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
            {route.path}
          </span>
        </div>
        <h3 style={{ fontSize: 24, fontWeight: 700, marginTop: 6, letterSpacing: "-0.02em", color: "var(--ds-color-foreground)" }}>
          {route.title}
        </h3>
        <p style={{ fontSize: 13, color: "var(--ds-color-muted-foreground)", marginTop: 6, maxWidth: 480, lineHeight: 1.55 }}>
          {route.summary}
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 10 }}>
        {route.cards.map((c) => (
          <button
            key={c}
            type="button"
            onClick={onNext}
            className="mono"
            style={{
              padding: "12px 14px",
              borderRadius: 8,
              border: "1px solid var(--ds-color-border)",
              background: "var(--ds-color-surface-subtle)",
              color: "var(--ds-color-foreground)",
              fontSize: 12,
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 6,
            }}
          >
            <span>{c}</span>
            <span style={{ color: "var(--ds-color-accent)", display: "inline-flex" }}>
              <IconArrowRight size={12} />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function RouteTransitionShowcase({ delay = 0, className }: RouteTransitionShowcaseProps = {}) {
  const [routeKey, setRouteKey] = useState<RouteKey>("home");
  const [outgoingKey, setOutgoingKey] = useState<RouteKey | null>(null);
  const [mode, setMode] = useState("curtain");
  const [phase, setPhase] = useState<"idle" | "covering" | "revealing">("idle");
  const [pendingRoute, setPendingRoute] = useState<RouteKey | null>(null);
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

  const navigateTo = (targetKey: RouteKey, overrideMode = mode) => {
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

  const handleSelectMode = (nextMode: string) => {
    setMode(nextMode);
    navigateTo(getNextRouteKey(routeKey), nextMode);
  };

  const current = ROUTES[routeKey];
  const outgoing = outgoingKey ? ROUTES[outgoingKey] : null;
  // Opposite-polarity Curtain Sweep: Light bg + Dark text in Dark mode; Dark bg + Light text in Light mode
  const curtainBg = isDark ? "#FAFAFA" : "#0A0A0A";
  const curtainFg = isDark ? "#0A0A0A" : "#FAFAFA";

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {TRANSITION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMode(m.id)}
              className="mono"
              style={{
                padding: "6px 10px",
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${mode === m.id ? "var(--ds-color-accent)" : "var(--ds-color-border)"}`,
                background: mode === m.id ? "var(--ds-color-accent-soft)" : "var(--ds-color-surface-subtle)",
                color: mode === m.id ? "var(--ds-color-foreground)" : "var(--ds-color-muted-foreground)",
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
            Delay {animDelay}ms
            <input type="range" min={0} max={1000} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 80 }} />
          </label>
          <button
            type="button"
            onClick={() => navigateTo(getNextRouteKey(routeKey))}
            className="mono"
            style={{
              padding: "6px 12px",
              fontSize: 11,
              borderRadius: 6,
              border: "1px solid var(--ds-color-accent)",
              background: "var(--ds-color-accent-soft)",
              color: "var(--ds-color-foreground)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <IconPlay size={11} />
            Next Route
          </button>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          borderRadius: 12,
          border: "1px solid var(--ds-color-border-strong)",
          background: "var(--ds-color-surface)",
          overflow: "hidden",
          minHeight: 284,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "10px 16px",
            borderBottom: "1px solid var(--ds-color-border)",
            background: "var(--ds-color-surface-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
            zIndex: 10,
          }}
        >
          <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)", fontWeight: 600 }}>
            MINI ROUTER // {current.path}
          </span>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {ROUTE_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => navigateTo(key)}
                className="mono"
                style={{
                  padding: "5px 10px",
                  fontSize: 11,
                  borderRadius: 6,
                  border: `1px solid ${routeKey === key ? "var(--ds-color-accent)" : "var(--ds-color-border)"}`,
                  background: routeKey === key ? "var(--ds-color-accent-soft)" : "transparent",
                  color: routeKey === key ? "var(--ds-color-foreground)" : "var(--ds-color-muted-foreground)",
                }}
              >
                {ROUTES[key].path}
              </button>
            ))}
          </div>
        </div>

        <div style={{ position: "relative", flex: 1, overflow: "hidden", display: "grid" }}>
          {(mode === "depth" || mode === "flip") && phase !== "idle" && outgoing ? (
            <>
              <div
                key={`out-${animKey}`}
                style={{
                  gridArea: "1 / 1",
                  zIndex: 1,
                  animation: `${mode === "flip" ? "rts-flip-old" : "rts-depth-old"} 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards`,
                  pointerEvents: "none",
                }}
              >
                <RouteView route={outgoing} onNext={() => {}} />
              </div>
              <div
                key={`in-${animKey}`}
                style={{
                  gridArea: "1 / 1",
                  zIndex: 2,
                  animation: `${mode === "flip" ? "rts-flip-new" : "rts-depth-new"} 460ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                }}
              >
                <RouteView route={current} onNext={() => navigateTo(getNextRouteKey(routeKey))} />
              </div>
            </>
          ) : (
            <div style={{ gridArea: "1 / 1" }}>
              <RouteView route={current} onNext={() => navigateTo(getNextRouteKey(routeKey))} />
            </div>
          )}

          {phase !== "idle" && mode === "blinds" && (
            <div key={`blinds-${animKey}-${phase}`} style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", pointerEvents: "none", zIndex: 20 }}>
              {[0, 1, 2, 3, 4].map((col) => (
                <div key={col} style={{ background: "var(--ds-color-accent)", animation: `${phase === "covering" ? "rts-blind-in" : "rts-blind-out"} 260ms ${col * 36}ms cubic-bezier(0.77, 0, 0.175, 1) both` }} />
              ))}
            </div>
          )}

          {phase !== "idle" && mode === "curtain" && (
            <div
              key={`curtain-${animKey}-${phase}`}
              style={{
                position: "absolute",
                inset: 0,
                background: curtainBg,
                color: curtainFg,
                borderLeft: "3px solid var(--ds-color-accent)",
                borderRight: "3px solid var(--ds-color-accent)",
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                zIndex: 20,
                animation: `${phase === "covering" ? "rts-curtain-in" : "rts-curtain-out"} 320ms cubic-bezier(0.77, 0, 0.175, 1) both`,
              }}
            >
              <span className="mono" style={{ fontSize: 14, fontWeight: 700, color: curtainFg, letterSpacing: "0.14em" }}>
                NAVIGATING → {ROUTES[pendingRoute || routeKey].path.toUpperCase()}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "slide" && (
            <div
              key={`slide-${animKey}-${phase}`}
              style={{
                position: "absolute",
                inset: 0,
                background: "var(--ds-color-primary)",
                color: "var(--ds-color-primary-foreground)",
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                zIndex: 20,
                animation: `${phase === "covering" ? "rts-slide-in" : "rts-slide-out"} 320ms cubic-bezier(0.77, 0, 0.175, 1) both`,
              }}
            >
              <span className="mono" style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.12em" }}>
                {ROUTES[pendingRoute || routeKey].tag}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "iris" && (
            <div
              key={`iris-${animKey}-${phase}`}
              style={{
                position: "absolute",
                inset: 0,
                background: "var(--ds-color-accent)",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                zIndex: 20,
                animation: `${phase === "covering" ? "rts-iris-in" : "rts-iris-out"} 330ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              }}
            >
              <span className="mono" style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em" }}>
                {ROUTES[pendingRoute || routeKey].tag}
              </span>
            </div>
          )}

          {phase !== "idle" && mode === "portal" && (
            <div
              key={`portal-${animKey}-${phase}`}
              style={{
                position: "absolute",
                inset: 0,
                background: "var(--ds-color-accent)",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
                pointerEvents: "none",
                zIndex: 20,
                animation: `${phase === "covering" ? "rts-portal-in" : "rts-portal-out"} 330ms cubic-bezier(0.22, 1, 0.36, 1) both`,
              }}
            >
              <span className="mono" style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em" }}>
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
