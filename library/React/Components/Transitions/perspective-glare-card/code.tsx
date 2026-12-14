import { useRef, useState } from "react";

/* DevSnips React — PerspectiveGlareCard
 * High-contrast 3D tilt & flip card with light/dark mode parity and configurable delay.
 */

export interface PerspectiveGlareCardProps {
  delay?: number;
  className?: string;
}

export function PerspectiveGlareCard({ delay = 0, className }: PerspectiveGlareCardProps = {}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [animDelay, setAnimDelay] = useState(delay);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 20,
      ry: (px - 0.5) * 22,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
      <div
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label="Flip specular foil 3D card"
        onMouseMove={handleMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false })}
        onClick={() => setFlipped((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((v) => !v);
          }
        }}
        style={{
          width: "100%",
          maxWidth: 440,
          height: 244,
          perspective: 1100,
          cursor: "pointer",
          borderRadius: 14,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            transformStyle: "preserve-3d",
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
            transition: tilt.active
              ? "transform 90ms ease-out"
              : `transform 560ms ${animDelay}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          {/* Front Face */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(0deg)",
              borderRadius: 14,
              border: "1px solid var(--ds-color-border-strong)",
              background: "var(--ds-color-surface-subtle)",
              color: "var(--ds-color-foreground)",
              boxShadow: "var(--ds-shadow-md)",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, var(--ds-color-accent) 22%, transparent), transparent 60%)`,
                opacity: tilt.active ? 1 : 0,
                transition: "opacity 200ms ease",
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative" }}>
              <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)", fontWeight: 600 }}>
                PASS #042 // HOVER &amp; FLIP
              </span>
              <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
                preserve-3d
              </span>
            </div>
            <div style={{ position: "relative" }}>
              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6, color: "var(--ds-color-foreground)" }}>
                Specular Foil Card
              </h3>
              <p style={{ fontSize: 13, color: "var(--ds-color-muted-foreground)", lineHeight: 1.5, margin: 0 }}>
                Cursor-tracked 3D rotation + subtle specular sheen with a full 180° flip on click.
              </p>
            </div>
          </div>

          {/* Back Face */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              borderRadius: 14,
              border: "1.5px solid var(--ds-color-accent)",
              background: "var(--ds-color-surface)",
              color: "var(--ds-color-foreground)",
              boxShadow: "var(--ds-shadow-md)",
              padding: 24,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-accent)", fontWeight: 600 }}>
                VERIFIED SPEC
              </span>
              <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-success)", fontWeight: 600 }}>
                0KB DEPS
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                ["Perspective", "1100px"],
                ["Max Tilt", "±22 deg"],
                ["Backface", "Hidden"],
                ["GPU Layer", "Transform"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "var(--ds-color-surface-subtle)",
                    border: "1px solid var(--ds-color-border)",
                  }}
                >
                  <div className="mono" style={{ fontSize: 10, color: "var(--ds-color-muted-foreground)" }}>{k}</div>
                  <div className="mono" style={{ fontSize: 13, fontWeight: 600, color: "var(--ds-color-foreground)" }}>{v}</div>
                </div>
              ))}
            </div>

            <span className="mono" style={{ fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
              Click card again to flip front
            </span>
          </div>
        </div>
      </div>

      <label className="mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--ds-color-muted-foreground)" }}>
        Flip Delay {animDelay}ms
        <input type="range" min={0} max={800} step={50} value={animDelay} onChange={(e) => setAnimDelay(Number(e.target.value))} style={{ width: 90 }} />
      </label>
    </div>
  );
}

export default PerspectiveGlareCard;
