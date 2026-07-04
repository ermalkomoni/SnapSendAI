interface StepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  label: string;
}

export function Stepper({ value, min, max, onChange, disabled, label }: StepperProps) {
  return (
    <div className="flex items-center gap-1 rounded-btn border border-border-soft bg-inset p-1">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-2 transition-colors hover:bg-border-soft hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
      >
        &minus;
      </button>
      <span className="flex-1 text-center font-mono text-sm text-text" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-text-2 transition-colors hover:bg-border-soft hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  );
}
