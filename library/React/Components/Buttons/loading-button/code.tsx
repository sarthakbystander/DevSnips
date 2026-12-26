import type { ButtonHTMLAttributes, ReactNode } from "react";

/* DevSnips React — LoadingButton
 * Action button with a first-class loading state. `loading` swaps the
 * leading slot for a spinner, sets aria-busy, and disables the button so
 * the action can't be double-fired. Layout is preserved (spinner occupies
 * the icon slot).
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export type LoadingVariant = "solid" | "outline" | "secondary" | "destructive" | "success";

export interface LoadingButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: LoadingVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  /** Label shown while loading (defaults to children). */
  loadingLabel?: ReactNode;
  iconLeft?: ReactNode;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const ASCII_GLYPHS = "08X8S0+010X:";
function asciiNoise(x: number, y: number): number {
  let v = Math.imul(x + 17, 374761393) + Math.imul(y + 29, 668265263);
  v = Math.imul(v ^ (v >>> 13), 1274126177);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967295;
}
function AsciiMaterial({ tone = "primary", disabled = false }: { tone?: "primary" | "danger" | "success" | "secondary"; disabled?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const btn = canvas?.closest("button");
    if (!canvas || !btn) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const html = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)");
    const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const rgba = (r: number, g: number, b: number, a: number) => `rgba(${r},${g},${b},${a})`;
    const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
    let w = 0, h = 0, dpr = 1, frame = 0, last = 0, ripStart: number | null = null, ripX = 0.07, ripY = 0.93;
    let hover = 0, targetHover = 0, px = 0.14, py = 0.23, tx = 0.14, ty = 0.23;
    let cells: Array<{ x: number; y: number; u: number; v: number; n: number; base: number; center: number; ch: string }> = [];
    let stip: number[] = [];
    let stops = ["#363636", "", "#111111"];
    const isDark = () => {
      const dt = html.getAttribute("data-theme");
      if (dt === "dark" || dt === "light") return dt === "dark";
      if (html.classList.contains("dark")) return true;
      if (html.classList.contains("light")) return false;
      return sysDark.matches;
    };
    const cacheStops = () => {
      const cs = getComputedStyle(btn);
      const pre = tone === "danger" ? "--ds-btn-danger-" : tone === "success" ? "--ds-btn-success-" : tone === "secondary" ? "--ds-btn-secondary-" : "--ds-btn-";
      const defTop = tone === "danger" ? "#b83543" : tone === "success" ? "#1c8c4a" : tone === "secondary" ? (isDark() ? "#2c2c2c" : "#ffffff") : (isDark() ? "#fcfcfc" : "#363636");
      const defBot = tone === "danger" ? "#861925" : tone === "success" ? "#136233" : tone === "secondary" ? (isDark() ? "#222222" : "#eceef2") : (isDark() ? "#c5c5c5" : "#111111");
      stops = [cs.getPropertyValue(pre + "top").trim() || defTop, cs.getPropertyValue(pre + "mid").trim(), cs.getPropertyValue(pre + "bottom").trim() || defBot];
    };
    const rebuild = () => {
      const pitch = 7.8, cols = Math.ceil(w / pitch), rows = Math.ceil(h / pitch);
      cells = [];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const u = (x + 0.5) * pitch / w, v = (y + 0.5) * pitch / h, n = asciiNoise(x, y);
        const curve = Math.exp(-Math.pow((v - (0.14 + 0.56 * u + 0.07 * Math.sin(u * 13))) / 0.23, 2));
        const edge = Math.exp(-Math.pow((u - 0.13) / 0.21, 2) - Math.pow((v - 0.27) / 0.54, 2));
        const center = 1 - 0.64 * Math.exp(-Math.pow((u - 0.52) / 0.28, 2) - Math.pow((v - 0.5) / 0.44, 2));
        cells.push({ x: x * pitch, y: y * pitch, u, v, n, base: 0.03 + 0.12 * curve + 0.30 * edge, center, ch: ASCII_GLYPHS[Math.floor(n * ASCII_GLYPHS.length) % ASCII_GLYPHS.length] });
      }
      stip = [];
      for (let y = 1; y < h; y += 3) for (let x = 1; x < w; x += 3) if (asciiNoise(x, y) > 0.81) stip.push(x, y);
    };
    const draw = (prog: number | null = null) => {
      if (!w || !h) return;
      const dark = isDark();
      const bright = (tone === "primary" && dark) || (tone === "secondary" && !dark);
      const isColor = tone === "danger" || tone === "success";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w * 0.65, h);
      g.addColorStop(0, stops[0]);
      if (stops[1]) g.addColorStop(0.55, stops[1]);
      g.addColorStop(1, stops[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const gl = ctx.createRadialGradient(px * w, py * h, 0, px * w, py * h, Math.max(w * 0.48, h * 1.6));
      gl.addColorStop(0, isColor ? rgba(tone === "danger" ? 255 : 215, tone === "danger" ? 217 : 255, tone === "danger" ? 221 : 230, disabled ? 0.008 : 0.055 + hover * 0.095) : rgba(255, 255, 255, disabled ? 0.01 : bright ? 0.10 + hover * 0.16 : 0.105 + hover * 0.16));
      gl.addColorStop(1, "transparent");
      ctx.fillStyle = gl;
      ctx.fillRect(0, 0, w, h);
      const pitch = 7.8, orig = ripX + 0.34 * (1 - ripY), amp = prog !== null ? Math.sin(Math.PI * prog) : 0;
      ctx.font = '6.9px "DM Mono","SFMono-Regular",Consolas,monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const ptr = Math.exp(-((c.u - px) * (c.u - px) * 13 + (c.v - py) * (c.v - py) * 2.7));
        let light = c.base + hover * 0.38 * ptr;
        if (prog !== null) {
          const ax = c.u + 0.34 * (1 - c.v);
          light += amp * (0.64 * Math.exp(-Math.pow((ax - orig - prog * 1.53) / 0.115, 2)) + 0.12 * Math.exp(-Math.pow((ax - orig - prog * 1.53 + 0.14) / 0.27, 2)));
        }
        light = clamp(light * c.center * (disabled ? 0.26 : 1), 0, 0.90);
        const ca = clamp(light * (0.18 + 0.43 * c.n), 0, 0.40);
        if (ca > 0.024) {
          if (tone === "danger") ctx.fillStyle = rgba(mix(174, 246, c.n), mix(82, 177, c.n), mix(94, 186, c.n), ca * 0.7);
          else if (tone === "success") ctx.fillStyle = rgba(mix(102, 190, c.n), mix(188, 246, c.n), mix(132, 210, c.n), ca * 0.65);
          else { const t = bright ? mix(100, 175, c.n) : mix(95, 213, c.n); ctx.fillStyle = rgba(t, t, t, ca * (bright ? 0.72 : 1)); }
          ctx.fillRect(c.x, c.y, pitch - 0.45, pitch - 0.45);
        }
        const ga = clamp((light - 0.02) * (0.28 + 0.50 * c.n), 0.016, 0.62);
        if (tone === "danger") ctx.fillStyle = rgba(mix(209, 255, c.n), mix(143, 233, c.n), mix(150, 235, c.n), ga * 0.78);
        else if (tone === "success") ctx.fillStyle = rgba(mix(180, 245, c.n), mix(225, 255, c.n), mix(195, 245, c.n), ga * 0.78);
        else { const gt = bright ? mix(64, 123, c.n) : mix(142, 231, c.n); ctx.fillStyle = rgba(gt, gt, gt, ga * (bright ? 0.74 : 1)); }
        ctx.fillText(c.ch, c.x + pitch * 0.5, c.y + pitch * 0.51);
      }
      ctx.fillStyle = bright ? rgba(45, 45, 45, disabled ? 0.018 : 0.036) : rgba(234, 234, 234, disabled ? 0.018 : 0.036);
      for (let i = 0; i < stip.length; i += 2) ctx.fillRect(stip[i], stip[i + 1], 0.65, 0.65);
    };
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      if (!w || !h) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      cacheStops(); rebuild(); draw();
    };
    const stop = () => { if (frame) cancelAnimationFrame(frame); frame = 0; last = 0; };
    const tick = (t: number) => {
      const dt = last ? Math.min(t - last, 40) : 16; last = t;
      const rate = 1 - Math.exp(-dt / 76);
      hover += (targetHover - hover) * rate; px += (tx - px) * rate; py += (ty - py) * rate;
      let p: number | null = null;
      if (ripStart !== null) { if (ripStart === 0) ripStart = t; p = clamp((t - ripStart) / 570); if (p >= 1) { p = null; ripStart = null; } }
      draw(p);
      if (ripStart !== null || Math.abs(hover - targetHover) > 0.004 || Math.abs(px - tx) > 0.004 || Math.abs(py - ty) > 0.004) frame = requestAnimationFrame(tick);
      else { hover = targetHover; px = tx; py = ty; stop(); draw(); }
    };
    const sched = () => { if (motion.matches || document.hidden) { hover = targetHover; px = tx; py = ty; ripStart = null; draw(); return; } if (!frame) frame = requestAnimationFrame(tick); };
    const xy = (e: PointerEvent | MouseEvent): [number, number] => { const r = btn.getBoundingClientRect(); return [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]; };
    const onEnter = (e: PointerEvent) => { if (disabled) return; [tx, ty] = xy(e); targetHover = 1; sched(); };
    const onMove = (e: PointerEvent) => { if (disabled) return; [tx, ty] = xy(e); sched(); };
    const onLeave = () => { targetHover = 0; tx = 0.14; ty = 0.23; sched(); };
    const onClick = (e: MouseEvent) => { if (disabled) return; if (e.detail > 0) [ripX, ripY] = xy(e); else { ripX = 0.07; ripY = 0.93; } ripStart = 0; sched(); };
    const onVis = () => { if (document.hidden && frame) { stop(); ripStart = null; hover = targetHover; px = tx; py = ty; draw(); } };
    const onTheme = () => { cacheStops(); draw(); };
    btn.addEventListener("pointerenter", onEnter);
    btn.addEventListener("pointermove", onMove);
    btn.addEventListener("pointerleave", onLeave);
    btn.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVis);
    sysDark.addEventListener?.("change", onTheme);
    const mo = typeof MutationObserver !== "undefined" ? new MutationObserver(onTheme) : null;
    mo?.observe(html, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(btn);
    resize();
    return () => {
      stop();
      btn.removeEventListener("pointerenter", onEnter);
      btn.removeEventListener("pointermove", onMove);
      btn.removeEventListener("pointerleave", onLeave);
      btn.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVis);
      sysDark.removeEventListener?.("change", onTheme);
      mo?.disconnect();
      ro?.disconnect();
    };
  }, [tone, disabled]);
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-[1px] z-0 overflow-hidden rounded-[7px] shadow-[inset_0_1px_0_var(--ds-btn-inset,rgba(255,255,255,0.1)),inset_0_-1px_0_rgba(0,0,0,0.16)]">
      <canvas ref={ref} className="block h-full w-full" />
    </span>
  );
}

function Spinner() {
  return (
    <svg className="h-[1em] w-[1em] shrink-0 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const SIZES: Record<ButtonSize, string> = {
  xs: "h-7 gap-1 px-2 text-xs [&_svg]:size-[14px]",
  sm: "h-10 gap-2 px-4 text-[13px] [&_svg]:size-[14px]",
  md: "h-[49px] gap-2.5 px-5 text-[15px] [&_svg]:size-4",
  lg: "h-[54px] gap-2.5 px-6 text-[16px] [&_svg]:size-[18px]",
  xl: "h-[60px] gap-3 px-7 text-[17px] [&_svg]:size-5",
};

const VARIANTS: Record<LoadingVariant, string> = {
  solid: "border-[var(--ds-btn-rim,#202020)] border-t-[var(--ds-btn-highlight,#585858)] text-[var(--ds-btn-fg,#f4f4f4)] bg-[linear-gradient(160deg,var(--ds-btn-top,#363636),var(--ds-btn-bottom,#111111))] shadow-[0_1px_0_var(--ds-btn-rim,#202020),0_4px_9px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-inset,rgba(255,255,255,0.1))] hover:shadow-[0_1px_0_var(--ds-btn-rim,#202020),0_6px_14px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-inset,rgba(255,255,255,0.1))] active:shadow-[0_1px_1px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_2px_3px_rgba(0,0,0,0.18)] [text-shadow:var(--ds-btn-label-shadow,0_1px_2px_rgba(0,0,0,0.27))]",
  outline: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.10),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
  secondary: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_3px_8px_rgba(0,0,0,0.08),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.11),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
  destructive: "border-[var(--ds-btn-danger-rim,#a32a37)] border-t-[var(--ds-btn-danger-highlight,#c94e5b)] text-[var(--ds-btn-danger-fg,#fff6f6)] bg-[linear-gradient(160deg,var(--ds-btn-danger-top,#b32b3a),var(--ds-btn-danger-bottom,#861925))] shadow-[0_1px_0_var(--ds-btn-danger-rim,#a32a37),0_4px_9px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-danger-inset,rgba(255,255,255,0.14))] hover:shadow-[0_1px_0_var(--ds-btn-danger-rim,#a32a37),0_6px_14px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-danger-inset,rgba(255,255,255,0.14))] active:shadow-[0_1px_1px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_2px_3px_rgba(0,0,0,0.2)] [text-shadow:0_1px_2px_rgba(0,0,0,0.24)]",
  success: "border-[var(--ds-btn-success-rim,#166f3a)] border-t-[var(--ds-btn-success-highlight,#47b06f)] text-[var(--ds-btn-success-fg,#f3fff7)] bg-[linear-gradient(160deg,var(--ds-btn-success-top,#1c8c4a),var(--ds-btn-success-bottom,#136233))] shadow-[0_1px_0_var(--ds-btn-success-rim,#166f3a),0_4px_9px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_rgba(255,255,255,0.14)] hover:shadow-[0_1px_0_var(--ds-btn-success-rim,#166f3a),0_6px_14px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_rgba(255,255,255,0.14)] active:shadow-[0_1px_1px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_2px_3px_rgba(0,0,0,0.2)] [text-shadow:0_1px_2px_rgba(0,0,0,0.24)]",
};

export function LoadingButton({
  children,
  variant = "solid",
  size = "md",
  block = false,
  loading = false,
  loadingLabel,
  iconLeft,
  disabled,
  className,
  type = "button",
  ...rest
}: LoadingButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      className={cx(
        "relative isolate overflow-hidden inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-[240ms] ease-[cubic-bezier(.22,.8,.28,1.06)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        VARIANTS[variant],
        SIZES[size],
        block && "w-full",
        className,
      )}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      <AsciiMaterial tone={variant === "destructive" ? "danger" : variant === "success" ? "success" : variant === "solid" ? "primary" : "secondary"} disabled={disabled && !loading} />
      <span className="relative z-[1] inline-flex items-center gap-[inherit]">{loading ? <Spinner /> : iconLeft}<span>{loading && loadingLabel !== undefined ? loadingLabel : children}</span></span>
    </button>
  );
}

export default LoadingButton;
