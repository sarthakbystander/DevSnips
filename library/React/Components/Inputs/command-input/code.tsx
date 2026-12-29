import type { ChangeEvent, InputHTMLAttributes } from "react";
import { useEffect, useId, useRef, useState } from "react";

export type InputSize = "sm" | "md" | "lg";
export type InputTone = "default" | "error" | "success";

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const INPUT_SIZES: Record<InputSize, string> = {
  sm: "h-8 px-2.5 text-[13px]",
  md: "h-9 px-3 text-sm",
  lg: "h-11 px-3.5 text-sm",
};

const ICON_SIZES: Record<InputSize, string> = {
  sm: "[&_svg]:size-[14px]",
  md: "[&_svg]:size-4",
  lg: "[&_svg]:size-[18px]",
};

function inputClasses(size: InputSize, tone: InputTone, hasLeading = false, hasTrailing = false): string {
  return cx(
    "w-full rounded-[var(--ds-radius-sm)] border bg-[var(--ds-color-input)] text-[var(--ds-color-foreground)] shadow-none transition-colors duration-150 ease-out placeholder:text-[var(--ds-color-muted-foreground)] hover:bg-[var(--ds-color-input-hover,var(--ds-color-input))] focus:bg-[var(--ds-color-input-focus,var(--ds-color-input))] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)] disabled:pointer-events-none disabled:bg-[var(--ds-color-muted)] disabled:text-[var(--ds-color-muted-foreground)] disabled:opacity-60 read-only:bg-[var(--ds-color-surface-subtle)] read-only:text-[var(--ds-color-muted-foreground)] motion-reduce:transition-none",
    tone === "error" ? "border-[var(--ds-color-destructive)]" : tone === "success" ? "border-[var(--ds-color-success)]" : "border-[var(--ds-color-border)] focus:border-[var(--ds-color-border-strong)]",
    INPUT_SIZES[size],
    hasLeading && "pl-9",
    hasTrailing && "pr-9",
  );
}

function Spinner() {
  return (
    <svg className="size-4 animate-spin motion-reduce:animate-none" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export interface CommandInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  commands?: string[];
  defaultOpen?: boolean;
  size?: InputSize;
  className?: string;
}

export function CommandInput({
  label = "Command",
  commands = ["Open settings", "Invite member", "Create project", "View deploy logs"],
  defaultOpen = false,
  size = "md",
  id,
  className,
  value,
  defaultValue = "",
  onChange,
  ...props
}: CommandInputProps) {
  const generatedId = useId();
  const inputId = id ?? `input-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const [internalValue, setInternalValue] = useState(String(defaultValue ?? ""));
  const [open, setOpen] = useState(defaultOpen);
  const [activeIndex, setActiveIndex] = useState(0);
  const currentValue = value === undefined ? internalValue : String(value);
  const normalized = currentValue.trim().toLowerCase();
  const filtered = normalized === ""
    ? commands
    : commands.filter((cmd) => cmd.toLowerCase().includes(normalized));

  useEffect(() => {
    if (activeIndex >= filtered.length) setActiveIndex(0);
  }, [filtered.length, activeIndex]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (value === undefined) setInternalValue(event.target.value);
    onChange?.(event);
    setActiveIndex(0);
    setOpen(true);
  }
  function choose(command: string) {
    if (value === undefined) setInternalValue(command);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="w-full">
      <label htmlFor={inputId} className="mb-2 block text-[13px] font-medium leading-5 text-[var(--ds-color-foreground)]">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open && filtered[activeIndex] ? `${inputId}-option-${activeIndex}` : undefined}
          className={cx(inputClasses(size, "default"), className)}
          value={currentValue}
          onFocus={() => setOpen(true)}
          onChange={handleChange}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
              if (filtered.length > 0) setActiveIndex((activeIndex + 1) % filtered.length);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              if (filtered.length > 0) setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
            }
            if (event.key === "Enter" && open && filtered[activeIndex]) {
              event.preventDefault();
              choose(filtered[activeIndex]);
            }
          }}
          placeholder="Search commands"
          {...props}
        />
        {open ? (
          <div
            id={listboxId}
            role="listbox"
            className="absolute z-10 mt-2 w-full rounded-[var(--ds-radius-md)] border border-[var(--ds-color-border-strong)] bg-[var(--ds-color-surface-elevated)] p-1 shadow-[var(--ds-shadow-md)]"
          >
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-xs text-[var(--ds-color-muted-foreground)]">No matching commands</p>
            ) : (
              filtered.map((command, index) => {
                const isActive = activeIndex === index;
                return (
                  <button
                    id={`${inputId}-option-${index}`}
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive ? "true" : "false"}
                    key={command}
                    type="button"
                    className={cx(
                      "flex w-full items-center justify-between rounded-[var(--ds-radius-sm)] px-3 py-2 text-left text-sm transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ds-color-focus-ring)]",
                      isActive
                        ? "bg-[var(--ds-color-surface-selected)] font-medium text-[var(--ds-color-foreground)] ring-1 ring-inset ring-[var(--ds-color-border-strong)]"
                        : "text-[var(--ds-color-foreground)] hover:bg-[var(--ds-color-surface-hover)]",
                    )}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(command)}
                  >
                    <span>{command}</span>
                    {isActive ? <span aria-hidden="true" className="font-mono text-[11px] text-[var(--ds-color-muted-foreground)]">↵</span> : null}
                  </button>
                );
              })
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default CommandInput;
