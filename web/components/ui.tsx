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

// Official mark: flap uses --accent, pouch uses --text (ink in light, paper in dark).
// The crease and lot are holes, so the page background shows through.
export function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <clipPath id="urim-logo-card">
          <rect x="0" y="0" width="100" height="100" rx="16.6033" ry="16.6033" />
        </clipPath>
      </defs>
      <g clipPath="url(#urim-logo-card)">
        <polygon fill="var(--accent)" points="-20,-20 120,-20 120.000,22.656 -20.000,70.157" />
        <path
          fill="var(--text)"
          fillRule="evenodd"
          d="M-20 120 L120 120 L120.000 29.375 L-20.000 76.875 Z M74.075 48.720 A21.005 21.005 0 0 1 36.083 61.610 L74.075 48.720 Z"
        />
      </g>
    </svg>
  );
}
