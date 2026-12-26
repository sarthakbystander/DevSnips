import type { ButtonHTMLAttributes, ReactNode } from "react";

/* DevSnips React — DestructiveButton
 * Destructive action. `solid` (filled color.destructive) or `outline`
 * (transparent + destructive text/border, hover -> destructive-soft).
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export type DestructiveVariant = "solid" | "outline";

export interface DestructiveButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: DestructiveVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  iconLeft?: ReactNode;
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

const VARIANTS: Record<DestructiveVariant, string> = {
  solid: "border-[var(--ds-btn-danger-rim,#a32a37)] border-t-[var(--ds-btn-danger-highlight,#c94e5b)] text-[var(--ds-btn-danger-fg,#fff6f6)] bg-[linear-gradient(160deg,var(--ds-btn-danger-top,#b32b3a),var(--ds-btn-danger-bottom,#861925))] shadow-[0_1px_0_var(--ds-btn-danger-rim,#a32a37),0_4px_9px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-danger-inset,rgba(255,255,255,0.14))] hover:shadow-[0_1px_0_var(--ds-btn-danger-rim,#a32a37),0_6px_14px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_1px_0_var(--ds-btn-danger-inset,rgba(255,255,255,0.14))] active:shadow-[0_1px_1px_var(--ds-btn-shadow,rgba(0,0,0,0.21)),inset_0_2px_3px_rgba(0,0,0,0.2)] [text-shadow:0_1px_2px_rgba(0,0,0,0.24)]",
  outline: "border-[var(--ds-btn-danger-rim,#a32a37)]/40 bg-transparent text-[var(--ds-btn-danger-top,#b32b3a)] hover:border-[var(--ds-btn-danger-rim,#a32a37)]/70 hover:bg-[var(--ds-color-destructive-soft)] hover:shadow-[0_2px_8px_rgba(179,43,58,0.14)] active:shadow-[inset_0_1px_2px_rgba(179,43,58,0.16)]",
};

export function DestructiveButton({
  children,
  variant = "solid",
  size = "md",
  block = false,
  loading = false,
  disabled,
  iconLeft,
  className,
  type = "button",
  ...rest
}: DestructiveButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-200 ease-[cubic-bezier(0.2,0.75,0.25,1)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        VARIANTS[variant],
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
    </button>
  );
}

export default DestructiveButton;
