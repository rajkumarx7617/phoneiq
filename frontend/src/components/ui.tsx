import { cn } from "@/lib/utils";

export function DecisionBadge({
  action,
  className,
}: {
  action: string;
  className?: string;
}) {
  const key = action.toLowerCase();
  const cls =
    key === "buy"
      ? "decision-buy"
      : key === "skip"
        ? "decision-skip"
        : "decision-negotiate";

  const label =
    key === "buy" ? "BUY NOW" : key === "skip" ? "SKIP" : key === "wait" ? "WAIT" : "NEGOTIATE";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-display text-sm font-bold tracking-wide",
        cls,
        className
      )}
    >
      <span className="h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  );
}

export function ScoreBar({
  label,
  value,
  tone = "brand",
}: {
  label: string;
  value: number;
  tone?: "brand" | "warn" | "danger";
}) {
  const color =
    tone === "danger" ? "var(--danger)" : tone === "warn" ? "var(--warn)" : "var(--brand)";
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between text-sm">
        <span className="text-[var(--muted)]">{label}</span>
        <span className="font-mono-num font-semibold">{value}/100</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[rgba(232,241,244,0.08)]">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.min(100, value)}%`, background: color }}
        />
      </div>
    </div>
  );
}

export function Metric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="min-w-0">
      <div className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">{label}</div>
      <div className="mt-1 font-mono-num text-2xl font-semibold tracking-tight sm:text-3xl">{value}</div>
      {hint ? <div className="mt-1 text-xs text-[var(--muted)]">{hint}</div> : null}
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl">
      {eyebrow ? (
        <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand)]">
          {eyebrow}
        </div>
      ) : null}
      <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {description ? <p className="mt-3 text-[var(--muted)]">{description}</p> : null}
    </div>
  );
}
