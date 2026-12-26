import type { ButtonHTMLAttributes, ReactNode } from "react";

/* DevSnips React — GhostButton
 * Transparent, borderless low-emphasis action. No border, transparent fill;
 * hover lifts to color.surface-hover. `active` applies surface-active +
 * aria-pressed for a selected state.
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface GhostButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSize;
  /** Pressed / selected appearance. Sets `aria-pressed`. */
  active?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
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

export function GhostButton({
  children,
  size = "md",
  active = false,
  disabled,
  iconLeft,
  iconRight,
  className,
  type = "button",
  ...rest
}: GhostButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={active || undefined}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-[240ms] ease-[cubic-bezier(.22,.8,.28,1.06)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        "border-transparent bg-transparent text-[var(--ds-btn-secondary-fg,#18181b)] hover:border-[var(--ds-btn-secondary-rim,#cfd2da)] hover:border-t-[var(--ds-btn-secondary-highlight,#ffffff)] hover:bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_3px_8px_rgba(0,0,0,0.07),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
        active && "bg-[var(--ds-color-surface-active)]",
        SIZES[size],
        className,
      )}
      disabled={disabled}
      {...rest}
    >
      {iconLeft}
      <span>{children}</span>
      {iconRight}
    </button>
  );
}

export default GhostButton;
