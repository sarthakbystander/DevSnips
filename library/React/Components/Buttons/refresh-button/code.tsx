import { useState } from "react";
import type { ButtonHTMLAttributes } from "react";

/* DevSnips React — RefreshButton
 * Re-fetch with in-flight feedback. onRefresh may return a Promise; while
 * pending the icon spins (reduced-motion safe), the button is disabled,
 * and aria-busy is set.
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export type RefreshVariant = "ghost" | "outline" | "secondary";

export interface RefreshButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  onRefresh?: () => void | Promise<void>;
  label?: string;
  showLabel?: boolean;
  variant?: RefreshVariant;
  size?: ButtonSize;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const SIZES: Record<ButtonSize, string> = {
  xs: "h-7 gap-1 px-2 text-xs [&_svg]:size-[14px]",
  sm: "h-10 gap-2 px-4 text-[13px] [&_svg]:size-[14px]",
  md: "h-[49px] gap-2.5 px-5 text-[15px] [&_svg]:size-4",
  lg: "h-[54px] gap-2.5 px-6 text-[16px] [&_svg]:size-[18px]",
  xl: "h-[60px] gap-3 px-7 text-[17px] [&_svg]:size-5",
};

const VARIANTS: Record<RefreshVariant, string> = {
  ghost: "border-transparent bg-transparent text-[var(--ds-btn-secondary-fg,#18181b)] hover:border-[var(--ds-btn-secondary-rim,#cfd2da)] hover:border-t-[var(--ds-btn-secondary-highlight,#ffffff)] hover:bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_3px_8px_rgba(0,0,0,0.07),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
  outline: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.10),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
  secondary: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_3px_8px_rgba(0,0,0,0.08),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.11),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
};

const ICON_ONLY: Record<ButtonSize, string> = {
  xs: "h-7 w-7 px-0 [&_svg]:size-[14px]",
  sm: "h-8 w-8 px-0 [&_svg]:size-[14px]",
  md: "h-9 w-9 px-0 [&_svg]:size-4",
  lg: "h-10 w-10 px-0 [&_svg]:size-[18px]",
  xl: "h-11 w-11 px-0 [&_svg]:size-5",
};

export function RefreshButton({
  onRefresh,
  label = "Refresh",
  showLabel = false,
  variant = "ghost",
  size = "sm",
  className,
  type = "button",
  ...rest
}: RefreshButtonProps) {
  const [loading, setLoading] = useState(false);
  async function run() {
    if (loading) return;
    setLoading(true);
    try { await Promise.resolve(onRefresh?.()); }
    finally { setLoading(false); }
  }
  return (
    <button
      type={type}
      aria-label={showLabel ? undefined : label}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-[240ms] ease-[cubic-bezier(.22,.8,.28,1.06)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        VARIANTS[variant],
        showLabel ? SIZES[size] : ICON_ONLY[size],
        className,
      )}
      onClick={run}
      disabled={loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      <svg className={cx("h-[1em] w-[1em] shrink-0", loading && "animate-spin motion-reduce:animate-none")} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 3v5h-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M3 21v-5h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {showLabel && <span>{loading ? "Refreshing…" : label}</span>}
    </button>
  );
}

export default RefreshButton;
