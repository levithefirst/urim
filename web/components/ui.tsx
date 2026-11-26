// Small shared pieces. Colours come only from the design tokens.
import Link from "next/link";
import { ThemeSwitch } from "./ThemeSwitch";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-border-subtle bg-surface p-4 ${className}`}>{children}</section>;
}

export function Button({
  children,
  kind = "primary",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "secondary" | "quiet" }) {
  const look =
    kind === "primary"
      ? "bg-accent text-on-accent hover:bg-accent-hover disabled:opacity-50"
      : kind === "secondary"
        ? "border border-border bg-surface text-text hover:bg-surface-2 disabled:opacity-50"
        : "text-accent-text underline underline-offset-4";
  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold focus-visible:ring-2 focus-visible:ring-focus ${look} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({ href, children, kind = "secondary", external = false }: { href: string; children: React.ReactNode; kind?: "primary" | "secondary"; external?: boolean }) {
  const look =
    kind === "primary" ? "bg-accent text-on-accent hover:bg-accent-hover" : "border border-border bg-surface text-text hover:bg-surface-2";
  const cls = `inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold focus-visible:ring-2 focus-visible:ring-focus ${look}`;
  return external ? (
    <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function Field({ label, hint, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-text">{label}</span>
      <input
        className="min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-base text-text placeholder:text-text-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        {...rest}
      />
      {hint && <span className="mt-1 block text-sm text-text-2">{hint}</span>}
    </label>
  );
}

export function Header() {
  return (
    <header className="mb-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold text-text">
        <Mark />
        Urim
      </Link>
      <ThemeSwitch />
    </header>
  );
}

// A placeholder mark until the logo lands at web/public/brand/.
export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="9" width="24" height="18" rx="4" className="fill-accent" />
      <path d="M4 15h24M16 9v18" className="stroke-on-accent" strokeWidth="2.5" />
      <path d="M16 9c-3-5-8-4-7-1s7 1 7 1c0 0 6 2 7-1s-4-4-7 1" fill="none" className="stroke-accent" strokeWidth="2.5" />
    </svg>
  );
}
