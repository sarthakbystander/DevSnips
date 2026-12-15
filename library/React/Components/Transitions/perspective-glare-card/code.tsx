import { useRef, useState } from "react";

/* DevSnips React — PerspectiveGlareCard
 * High-contrast 3D tilt & flip card with light/dark mode parity and configurable delay.
 */

export function PerspectiveGlareCard({ delay = 0, className }: PerspectiveGlareCardProps = {}) {
  const cardRef = useRef(null);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [animDelay, setAnimDelay] = useState(delay);

  const handleMove = (e) => {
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
    <div className={`flex flex-col gap-3.5 items-center ${className ?? ""}`}>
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
        className="w-full max-w-[440px] h-[244px] [perspective:1100px] cursor-pointer rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
      >
        <div
          className="relative w-full h-full [transform-style:preserve-3d] motion-reduce:transition-none"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
            transition: tilt.active
              ? "transform 90ms ease-out"
              : `transform 560ms ${animDelay}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        >
          {/* Front Face */}
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(0deg)] rounded-[14px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-md)] p-6 flex flex-col justify-between overflow-hidden">
            <div
              className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ease-in-out motion-reduce:transition-none ${
                tilt.active ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, color-mix(in srgb, var(--ds-color-accent) 22%, transparent), transparent 60%)`,
              }}
            />
            <div className="flex justify-between items-center relative">
              <span className="mono text-[11px] text-[var(--ds-color-accent)] font-semibold">
                PASS #042 // HOVER &amp; FLIP
              </span>
              <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
                preserve-3d
              </span>
            </div>
            <div className="relative">
              <h3 className="text-[22px] font-bold mb-1.5 text-[var(--ds-color-foreground)]">
                Specular Foil Card
              </h3>
              <p className="text-[13px] text-[var(--ds-color-muted-foreground)] leading-normal m-0">
                Cursor-tracked 3D rotation + subtle specular sheen with a full 180° flip on click.
              </p>
            </div>
          </div>

          {/* Back Face */}
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] rounded-[14px] border-[1.5px] border-[var(--ds-color-accent)] bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-md)] p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className="mono text-[11px] text-[var(--ds-color-accent)] font-semibold">
                VERIFIED SPEC
              </span>
              <span className="mono text-[11px] text-[var(--ds-color-success)] font-semibold">
                0KB DEPS
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                ["Perspective", "1100px"],
                ["Max Tilt", "±22 deg"],
                ["Backface", "Hidden"],
                ["GPU Layer", "Transform"],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="px-2.5 py-2 rounded-[8px] bg-[var(--ds-color-surface-subtle)] border border-[var(--ds-color-border)]"
                >
                  <div className="mono text-[10px] text-[var(--ds-color-muted-foreground)]">{k}</div>
                  <div className="mono text-[13px] font-semibold text-[var(--ds-color-foreground)]">{v}</div>
                </div>
              ))}
            </div>

            <span className="mono text-[11px] text-[var(--ds-color-muted-foreground)]">
              Click card again to flip front
            </span>
          </div>
        </div>
      </div>

      <label className="mono inline-flex items-center gap-1.5 text-[11px] text-[var(--ds-color-muted-foreground)]">
        Flip Delay {animDelay}ms
        <input
          type="range"
          min={0}
          max={800}
          step={50}
          value={animDelay}
          onChange={(e) => setAnimDelay(Number(e.target.value))}
          className="w-[90px] rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
        />
      </label>
    </div>
  );
}

export default PerspectiveGlareCard;
