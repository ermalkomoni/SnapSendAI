"use client";

import { useRef, type KeyboardEvent } from "react";
import type { IconComponent } from "@/components/icons";

export interface ChoiceTab<T extends string> {
  value: T;
  label: string;
  icon: IconComponent;
}

interface ChoiceTabsProps<T extends string> {
  options: readonly ChoiceTab<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  disabled?: boolean;
}

/**
 * A compact pill for switching top-level modes (e.g. Text vs File). Every tab
 * gets an identical column and a single highlight slides between them, so the
 * control stays symmetric whichever option is active. Follows the radiogroup
 * pattern: one tab stop, arrow keys move the selection.
 */
export function ChoiceTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  disabled,
}: ChoiceTabsProps<T>) {
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step =
      e.key === "ArrowRight" || e.key === "ArrowDown"
        ? 1
        : e.key === "ArrowLeft" || e.key === "ArrowUp"
          ? -1
          : 0;
    if (step === 0 || disabled) return;
    e.preventDefault();
    const next = (activeIndex + step + options.length) % options.length;
    onChange(options[next].value);
    buttonsRef.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={handleKeyDown}
      className="relative inline-grid rounded-full border border-border-soft bg-inset p-[3px]"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-[3px] left-[3px] rounded-full bg-gradient-to-r from-violet to-indigo-500 shadow-[0_2px_12px_-2px_rgba(139,92,246,0.7)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          width: `calc((100% - 6px) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />

      {options.map((option, index) => {
        const active = index === activeIndex;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            ref={(el) => {
              buttonsRef.current[index] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`relative z-10 flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-1 focus-visible:ring-offset-inset disabled:cursor-not-allowed disabled:opacity-50 ${
              active ? "text-white" : "text-text-2 hover:text-text"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
