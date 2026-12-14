import { useRef, useState } from "react";

/* DevSnips React — FannedCardStack
 * Light & dark mode aware fanned card deck.
 */

export interface FannedCardStackProps {
  className?: string;
}

const CARDS = [
  { id: 1, tag: "01 / ROUTE", title: "View Transitions", color: "#ff4d24", desc: "Circular origin wipe & shared-element route morph." },
  { id: 2, tag: "02 / SVG", title: "Metaball Morph", color: "#10b981", desc: "Liquid droplet bridges via feColorMatrix." },
  { id: 3, tag: "03 / MASK", title: "Scroll Iris", color: "#f59e0b", desc: "Scroll-bound clip-path geometry without lag." },
  { id: 4, tag: "04 / POINTER", title: "Velocity Tilt", color: "var(--ds-color-accent)", desc: "Tactile stickers & cards that react to drag speed." },
];

export function FannedCardStack({ className }: FannedCardStackProps = {}) {
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [fanned, setFanned] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dragStartRef = useRef<number | null>(null);

  const cycleTop = () => {
    setOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = e.clientX;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current === null) return;
    setDragX(e.clientX - dragStartRef.current);
  };

  const onPointerUp = () => {
    if (dragStartRef.current === null) return;
    if (Math.abs(dragX) > 55 || Math.abs(dragX) < 6) {
      cycleTop();
    }
    dragStartRef.current = null;
    setDragX(0);
  };

  return (
    <div className={className} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div
        onMouseEnter={() => setFanned(true)}
        onMouseLeave={() => setFanned(false)}
        style={{
          position: "relative",
          height: 270,
          borderRadius: 12,
          border: "1px solid var(--ds-color-border)",
          background: "var(--ds-color-surface-subtle)",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          userSelect: "none",
          touchAction: "none",
        }}
      >
        <div style={{ position: "relative", width: 256, height: 176 }}>
          {order.map((cardIndex, stackPos) => {
            const card = CARDS[cardIndex];
            const isTop = stackPos === 0;
            const offset = stackPos - 1.5;
            const baseRotate = fanned ? offset * 10 : offset * 3;
            const baseTx = fanned ? offset * 34 : stackPos * 4;
            const baseTy = fanned ? Math.abs(offset) * 8 : stackPos * -5;
            const scale = 1 - stackPos * 0.04;

            const tx = isTop ? baseTx + dragX : baseTx;
            const rotate = isTop ? baseRotate + dragX * 0.08 : baseRotate;

            return (
              <div
                key={card.id}
                onPointerDown={isTop ? onPointerDown : undefined}
                onPointerMove={isTop ? onPointerMove : undefined}
                onPointerUp={isTop ? onPointerUp : undefined}
                onPointerCancel={isTop ? onPointerUp : undefined}
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: 12,
                  padding: 18,
                  background: "var(--ds-color-surface)",
                  color: "var(--ds-color-foreground)",
                  border: `1.5px solid ${isTop ? card.color : "var(--ds-color-border-strong)"}`,
                  boxShadow: "var(--ds-shadow-md)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  cursor: isTop ? "grab" : "default",
                  transform: `translate3d(${tx}px, ${baseTy}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  zIndex: CARDS.length - stackPos,
                  transition:
                    isTop && dragStartRef.current !== null
                      ? "none"
                      : "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 200ms ease",
                }}
              >
                <span className="mono" style={{ fontSize: 11, fontWeight: 600, color: card.color }}>
                  {card.tag}
                </span>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 4, color: "var(--ds-color-foreground)" }}>{card.title}</div>
                  <div style={{ fontSize: 12, color: "var(--ds-color-muted-foreground)", lineHeight: 1.45 }}>{card.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <span className="mono" style={{ fontSize: 12, color: "var(--ds-color-muted-foreground)" }}>
          Hover to fan · Drag or click top card to flick
        </span>
        <button
          type="button"
          onClick={cycleTop}
          className="mono"
          style={{
            padding: "6px 12px",
            fontSize: 12,
            borderRadius: 6,
            border: "1px solid var(--ds-color-border-strong)",
            background: "var(--ds-color-surface-subtle)",
            color: "var(--ds-color-foreground)",
          }}
        >
          Flick Top →
        </button>
      </div>
    </div>
  );
}

export default FannedCardStack;
