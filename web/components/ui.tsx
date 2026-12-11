// Small shared pieces. Colours come only from the design tokens.
import Link from "next/link";
import { ThemeSwitch } from "./ThemeSwitch";

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-[28px] border border-border-subtle/70 bg-surface p-5 lift ${className}`}>{children}</section>;
}

export function Button({
  children,
  kind = "primary",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "primary" | "secondary" | "quiet" }) {
  const look =
    kind === "primary"
      ? "btn-primary text-on-accent hover:bg-accent-hover disabled:opacity-50"
      : kind === "secondary"
        ? "border border-border-subtle bg-surface text-text lift hover:bg-surface-2 disabled:opacity-50"
        : "text-accent-text underline underline-offset-4";
  return (
    <button
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-base font-semibold press focus-visible:ring-2 focus-visible:ring-focus ${look} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({ href, children, kind = "secondary", external = false }: { href: string; children: React.ReactNode; kind?: "primary" | "secondary"; external?: boolean }) {
  const look =
    kind === "primary" ? "btn-primary text-on-accent" : "border border-border-subtle bg-surface text-text lift hover:bg-surface-2";
  const cls = `inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 text-base font-semibold press focus-visible:ring-2 focus-visible:ring-focus ${look}`;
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
        className="min-h-12 w-full rounded-2xl border border-border-subtle bg-surface-2/60 px-4 text-base text-text placeholder:text-text-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        {...rest}
      />
      {hint && <span className="mt-1 block text-sm text-text-2">{hint}</span>}
    </label>
  );
}

export function Header() {
  return (
    <header className="glass lift sticky top-3 z-20 mx-auto mb-6 flex w-full max-w-6xl items-center justify-between rounded-full border border-white/50 py-1.5 pl-4 pr-1.5">
      <Link href="/" className="font-display flex items-center gap-2 text-xl font-extrabold text-text">
        <Mark />
        Urim
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1 text-sm font-medium">
        <Link href="/judges" className="hidden rounded-full px-3 py-2 text-text-2 hover:text-text sm:inline-block">For judges</Link>
        <Link href="/compare" className="hidden rounded-full px-3 py-2 text-text-2 hover:text-text sm:inline-block">Compare</Link>
        <ThemeSwitch />
      </nav>
    </header>
  );
}

function CloudShape({ className = "", w = 220 }: { className?: string; w?: number }) {
  return (
    <svg className={`cloud ${className}`} width={w} height={w * 0.45} viewBox="0 0 200 90" fill="none" aria-hidden="true">
      <path d="M30 80h140a22 22 0 0 0 0-44 34 34 0 0 0-64-14 26 26 0 0 0-44 16A22 22 0 0 0 30 80Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M42 86h118" stroke="currentColor" strokeWidth="1.2" opacity=".6" />
    </svg>
  );
}

// Outlined clouds drifting in the sky behind every page. Decorative only.
export function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <CloudShape className="drift-a left-[4%] top-[150px]" w={240} />
      <CloudShape className="drift-b right-[6%] top-[90px]" w={180} />
      <CloudShape className="drift-a right-[30%] top-[420px] hidden sm:block" w={150} />
      <CloudShape className="drift-b left-[22%] top-[560px] hidden sm:block" w={200} />
    </div>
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
