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
  xs: "h-7 gap-2 px-2 text-xs [&_svg]:size-[13px]",
  sm: "h-9 gap-2.5 px-3 text-[13px] [&_svg]:size-3.5",
  md: "h-10 gap-3 px-3.5 text-sm [&_svg]:size-4",
  lg: "h-11 gap-3 px-4 text-[14px] [&_svg]:size-4",
  xl: "h-12 gap-3.5 px-4 text-[15px] [&_svg]:size-[18px]",
};

const VARIANTS: Record<CommandVariant, string> = {
  outline:
    "border-[var(--ds-color-border-strong,#c7c7c7)] bg-[var(--ds-color-surface,#ffffff)] text-[var(--ds-color-muted-foreground,#52525b)] shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_1px_2px_rgba(0,0,0,0.04)] hover:border-[var(--ds-color-foreground,#18181b)]/35 hover:text-[var(--ds-color-foreground,#18181b)] hover:bg-[var(--ds-color-surface-subtle,#f4f4f5)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_1px_2px_rgba(0,0,0,0.35)]",
  secondary:
    "border-[var(--ds-color-border,#d4d4d8)] bg-[var(--ds-color-surface-subtle,#f4f4f5)] text-[var(--ds-color-muted-foreground,#52525b)] shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] hover:border-[var(--ds-color-border-strong,#a1a1aa)] hover:text-[var(--ds-color-foreground,#18181b)] hover:bg-[var(--ds-color-surface,#ffffff)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)]",
};

const KBD =
  "inline-flex shrink-0 items-center rounded-[5px] border border-[var(--ds-color-border-strong,#d4d4d8)] " +
  "bg-[var(--ds-color-background,#fafafa)] px-1.5 py-0.5 font-['DM_Mono',ui-monospace,monospace] text-[10.5px] font-medium leading-none tracking-[-0.02em] " +
  "text-[var(--ds-color-muted-foreground,#52525b)] shadow-[0_1px_0_rgba(0,0,0,0.06)]";

export function CommandButton({
  placeholder = "Search commands…",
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
        "inline-flex w-full max-w-[360px] select-none items-center justify-between whitespace-nowrap rounded-[8px] border font-['Space_Grotesk',var(--ds-font-sans,system-ui,sans-serif)] font-medium tracking-[-0.015em] leading-none transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-foreground,#18181b)] disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      onClick={onOpen}
      {...rest}
    >
      <span className="inline-flex min-w-0 items-center gap-2">
        <svg className="h-[1em] w-[1em] shrink-0 opacity-75" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
          <path d="m21 21-4.3-4.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="truncate">{placeholder}</span>
      </span>
      <kbd className={KBD} aria-hidden="true">{shortcut}</kbd>
    </button>
  );
}

export default CommandButton;
