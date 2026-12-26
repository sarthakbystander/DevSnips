import { useEffect } from "react";
import type { ButtonHTMLAttributes } from "react";

/* DevSnips React — CommandButton
 * Opens a command palette. Wide trigger + search icon + placeholder + kbd
 * hint. bindShortcut listens for Cmd/Ctrl+K to call onOpen.
 */

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";
export type CommandVariant = "outline" | "secondary";

export interface CommandButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  placeholder?: string;
  shortcut?: string;
  onOpen?: () => void;
  variant?: CommandVariant;
  size?: ButtonSize;
  bindShortcut?: boolean;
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

const VARIANTS: Record<CommandVariant, string> = {
  outline: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_2px_6px_rgba(0,0,0,0.06),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.10),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
  secondary: "border-[var(--ds-btn-secondary-rim,#cfd2da)] border-t-[var(--ds-btn-secondary-highlight,#ffffff)] text-[var(--ds-btn-secondary-fg,#18181b)] bg-[image:var(--ds-btn-tex-sec,none),linear-gradient(160deg,var(--ds-btn-secondary-top,#ffffff),var(--ds-btn-secondary-bottom,#eceef2))] bg-[length:cover,100%_100%] shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_3px_8px_rgba(0,0,0,0.08),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] hover:shadow-[0_1px_0_var(--ds-btn-secondary-rim,#cfd2da),0_5px_12px_rgba(0,0,0,0.11),inset_0_1px_0_var(--ds-btn-secondary-inset,rgba(255,255,255,0.9))] active:shadow-[inset_0_2px_3px_rgba(0,0,0,0.10)]",
};

const KBD =
  "inline-flex items-center rounded-[var(--ds-radius-xs)] border border-[var(--ds-color-border)] " +
  "bg-[var(--ds-color-surface-subtle)] px-1.5 py-0.5 font-['DM_Mono',ui-monospace,monospace] text-[11px] leading-none " +
  "text-[var(--ds-color-muted-foreground)]";

export function CommandButton({
  placeholder = "Search or run a command…",
  shortcut = "⌘K",
  onOpen,
  variant = "outline",
  size = "md",
  bindShortcut = true,
  className,
  type = "button",
  ...rest
}: CommandButtonProps) {
  useEffect(() => {
    if (!bindShortcut) return;
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpen?.();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [bindShortcut, onOpen]);

  return (
    <button
      type={type}
      className={cx(
        "inline-flex select-none items-center justify-center whitespace-nowrap rounded-[var(--ds-btn-radius,9px)] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-bold tracking-[-0.03em] leading-none transition-[transform,box-shadow,background-color,border-color,color,opacity] duration-[240ms] ease-[cubic-bezier(.22,.8,.28,1.06)] hover:-translate-y-px active:translate-y-px active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-btn-focus,#242424)] disabled:pointer-events-none disabled:transform-none disabled:opacity-55 aria-[busy=true]:opacity-95 motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:active:transform-none",
        VARIANTS[variant],
        SIZES[size],
        "w-full max-w-[420px] justify-between text-[var(--ds-color-muted-foreground)]",
        className,
      )}
      onClick={onOpen}
      {...rest}
    >
      <span className="inline-flex items-center gap-2">
        <svg className="h-[1em] w-[1em] shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
          <path d="m21 21-4.3-4.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>{placeholder}</span>
      </span>
      <kbd className={KBD} aria-hidden="true">{shortcut}</kbd>
    </button>
  );
}

export default CommandButton;
