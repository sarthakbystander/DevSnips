import type { ButtonHTMLAttributes, ReactNode } from "react";

/* DevSnips React — SolidButton
 * Filled primary action. High-emphasis: one per surface. Built on the
 * semantic tokens color.primary / color.primary-foreground from
 * React/DESIGN_TOKENS.md. Tailwind utilities consume the tokens via
 * arbitrary values (var(--ds-...)) so the button themes with the surface.
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface SolidButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Control height. `md` (36px) is the default. */
  size?: ButtonSize;
  /** Fill the available width (`w-full`). */
  block?: boolean;
  /** Show a spinner and disable interaction while an action is pending. */
  loading?: boolean;
  /** Leading icon node. */
  iconLeft?: ReactNode;
  /** Trailing icon node. */
  iconRight?: ReactNode;
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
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
  sm: "h-8 gap-1.5 px-3 text-xs [&_svg]:size-[14px]",
  md: "h-9 gap-2 px-3.5 text-[13px] [&_svg]:size-4",
  lg: "h-10 gap-2 px-4 text-[13px] [&_svg]:size-[18px]",
  xl: "h-11 gap-2 px-5 text-sm [&_svg]:size-5",
};

export function SolidButton({
  children,
  size = "md",
  block = false,
  loading = false,
  disabled,
  iconLeft,
  iconRight,
  className,
  type = "button",
  ...rest
}: SolidButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-200 ease-[cubic-bezier(0.2,0.75,0.25,1)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        "border-[var(--ds-btn-rim,#202020)] border-t-[var(--ds-btn-highlight,#585858)] text-[var(--ds-btn-fg,#f4f4f4)] bg-[linear-gradient(160deg,var(--ds-btn-top,#363636),var(--ds-btn-bottom,#111111))] shadow-[0_1px_0_var(--ds-btn-rim,#202020),0_4px_9px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-inset,rgba(255,255,255,0.1))] hover:shadow-[0_1px_0_var(--ds-btn-rim,#202020),0_6px_14px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-inset,rgba(255,255,255,0.1))] active:shadow-[0_1px_1px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_2px_3px_rgba(0,0,0,0.18)] [text-shadow:var(--ds-btn-label-shadow,0_1px_2px_rgba(0,0,0,0.27))]",
        SIZES[size],
        block && "w-full",
        className,
      )}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : iconLeft}
      <span>{children}</span>
      {!loading && iconRight}
    </button>
  );
}

export default SolidButton;
