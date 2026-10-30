import { LoaderIcon } from "@/components/icons";

interface SpinnerProps {
  className?: string;
  label?: string;
}

/** A small spinning indicator. `label` is read by screen readers via visually-hidden text. */
export function Spinner({ className = "", label = "Loading" }: SpinnerProps) {
  return (
    <span role="status" className="inline-flex">
      <LoaderIcon className={`h-4 w-4 animate-spin text-current ${className}`} />
      <span className="sr-only">{label}</span>
    </span>
  );
}
