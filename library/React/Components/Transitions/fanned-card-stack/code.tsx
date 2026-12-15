import { useRef, useState } from "react";

/* DevSnips React — FannedCardStack
 * Light & dark mode aware fanned card deck.
 */

const CARDS = [
  { id: 1, tag: "01 / ROUTE", title: "View Transitions", color: "var(--ds-color-accent)", desc: "Circular origin wipe & shared-element route morph." },
  { id: 2, tag: "02 / SVG", title: "Metaball Morph", color: "color-mix(in srgb, var(--ds-color-accent) 70%, var(--ds-color-foreground))", desc: "Liquid droplet bridges via feColorMatrix." },
  { id: 3, tag: "03 / MASK", title: "Scroll Iris", color: "color-mix(in srgb, var(--ds-color-accent) 45%, var(--ds-color-foreground))", desc: "Scroll-bound clip-path geometry without lag." },
  { id: 4, tag: "04 / POINTER", title: "Velocity Tilt", color: "var(--ds-color-accent)", desc: "Tactile stickers & cards that react to drag speed." },
];

export function FannedCardStack({ className }: FannedCardStackProps = {}) {
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [fanned, setFanned] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dragStartRef = useRef(null);

  const cycleTop = () => {
    setOrder((prev) => [...prev.slice(1), prev[0]]);
  };

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = e.clientX;
  };

  const onPointerMove = (e) => {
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
    <div className={`flex flex-col gap-3.5 ${className ?? ""}`}>
      <div
        onMouseEnter={() => setFanned(true)}
        onMouseLeave={() => setFanned(false)}
        className="relative h-[270px] rounded-[12px] border border-[var(--ds-color-border)] bg-[var(--ds-color-surface-subtle)] grid place-items-center overflow-hidden select-none touch-none"
      >
        <div className="relative w-64 h-44">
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
                className={`absolute inset-0 rounded-[12px] p-[18px] bg-[var(--ds-color-surface)] text-[var(--ds-color-foreground)] shadow-[var(--ds-shadow-md)] flex flex-col justify-between motion-reduce:transition-none ${
                  isTop ? "cursor-grab" : "cursor-default"
                }`}
                style={{
                  border: `1.5px solid ${isTop ? card.color : "var(--ds-color-border-strong)"}`,
                  transform: `translate3d(${tx}px, ${baseTy}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  zIndex: CARDS.length - stackPos,
                  transition:
                    isTop && dragStartRef.current !== null
                      ? "none"
                      : "transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 200ms ease",
                }}
              >
                <span className="mono text-[11px] font-semibold" style={{ color: card.color }}>
                  {card.tag}
                </span>
                <div>
                  <div className="text-[18px] font-bold mb-1 text-[var(--ds-color-foreground)]">{card.title}</div>
                  <div className="text-[12px] text-[var(--ds-color-muted-foreground)] leading-[1.45]">{card.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center flex-wrap gap-2.5">
        <span className="mono text-[12px] text-[var(--ds-color-muted-foreground)]">
          Hover to fan · Drag or click top card to flick
        </span>
        <button
          type="button"
          onClick={cycleTop}
          className="mono px-3 py-1.5 text-[12px] rounded-[6px] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-subtle)] text-[var(--ds-color-foreground)] transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ds-color-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--ds-color-surface)]"
        >
          Flick Top →
        </button>
      </div>
    </div>
  );
}

export default FannedCardStack;
