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
      <span>{loading && loadingLabel !== undefined ? loadingLabel : children}</span>
    </button>
  );
}

export default LoadingButton;
