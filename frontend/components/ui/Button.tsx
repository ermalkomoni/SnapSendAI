import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-btn px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-violet focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-gradient-to-r from-violet to-indigo-500 text-white shadow-btn hover:brightness-110",
  outline: "border border-border text-text hover:bg-border-soft",
  ghost: "text-text-2 hover:bg-border-soft hover:text-text",
  danger: "border border-ember-2/40 bg-ember-2/10 text-ember-2 hover:bg-ember-2/20",
};

/** Shared class builder so non-<button> CTAs (e.g. Next `Link`) can match exactly. */
export function buttonClasses(variant: ButtonVariant = "primary", className = ""): string {
  return `${BASE} ${VARIANTS[variant]} ${className}`;
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  return <button className={buttonClasses(variant, className)} {...props} />;
}
