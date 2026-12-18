import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import type { AppStatus, Citation, Source } from "@/lib/types";

export function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

/* ---------- Buttons ---------- */

type Variant = "primary" | "secondary" | "ghost" | "danger" | "danger-ghost";
const variants: Record<Variant, string> = {
  primary: "bg-accent text-on-accent border-accent hover:brightness-110",
  secondary: "bg-surface text-fg border-line-strong hover:bg-surface-2",
  ghost: "bg-transparent text-fg border-transparent hover:bg-surface-2",
  danger: "bg-danger text-on-danger border-danger hover:brightness-110",
  "danger-ghost": "bg-transparent text-bad border-line-strong hover:bg-surface-2",
};
const base =
  "inline-flex items-center justify-center gap-2 rounded-[9px] border font-medium whitespace-nowrap transition disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:brightness-100";

interface BtnProps {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
  icon?: IconName;
  iconRight?: IconName;
  full?: boolean;
  children: ReactNode;
}
const sizeCls = { sm: "min-h-9 px-3 text-[13px]", md: "min-h-10 px-4 text-sm", lg: "min-h-12 px-6 text-base" };

export function Button({ variant = "primary", size = "md", icon, iconRight, full, children, className, ...rest }: BtnProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx(base, variants[variant], sizeCls[size], full && "w-full", className)} {...rest}>
      {icon && <Icon name={icon} size={16} strokeWidth={2} />}
      {children}
      {iconRight && <Icon name={iconRight} size={16} strokeWidth={2} />}
    </button>
  );
}

export function ButtonLink({ href, variant = "primary", size = "md", icon, iconRight, full, children, external }: BtnProps & { href: string; external?: boolean }) {
  const cls = cx(base, variants[variant], sizeCls[size], full && "w-full", "no-underline");
  const inner = (
    <>
      {icon && <Icon name={icon} size={16} strokeWidth={2} />}
      {children}
      {iconRight && <Icon name={iconRight} size={16} strokeWidth={2} />}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/* ---------- Badges ---------- */

export type Tone = "ok" | "warn" | "bad" | "accent" | "info" | "neutral";
const tones: Record<Tone, string> = {
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  accent: "bg-accent-weak text-accent-text",
  info: "bg-info-bg text-info",
  neutral: "bg-surface-2 text-muted",
};

export function Badge({ tone = "neutral", icon, dot, big, children }: { tone?: Tone; icon?: IconName; dot?: boolean; big?: boolean; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full font-medium leading-[18px]", big ? "px-3 py-[5px] text-[13px]" : "px-2.5 py-[3px] text-xs", tones[tone])}>
      {icon ? <Icon name={icon} size={13} strokeWidth={2.2} /> : dot ? <span className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export const statusMeta: Record<AppStatus, { label: string; tone: Tone; icon: IconName }> = {
  drafted: { label: "Drafted", tone: "accent", icon: "pencil" },
  approved: { label: "Approved", tone: "info", icon: "check" },
  sent: { label: "Sent", tone: "ok", icon: "send" },
  rejected: { label: "Rejected", tone: "neutral", icon: "x" },
  manual: { label: "Needs manual", tone: "warn", icon: "hand" },
};

export function StatusBadge({ status, big }: { status: AppStatus; big?: boolean }) {
  const m = statusMeta[status];
  return (
    <Badge tone={m.tone} icon={m.icon} big={big}>
      {m.label}
    </Badge>
  );
}

export function SkillChip({ name, kind }: { name: string; kind: "matched" | "gap" }) {
  return kind === "matched" ? (
    <Badge tone="ok" icon="check">
      {name}
    </Badge>
  ) : (
    <Badge tone="warn" icon="gap">
      {name}
    </Badge>
  );
}

/* ---------- Citation tag: every sentence shows where it came from ---------- */

export function Cite({ cite, onClickHref }: { cite: Citation; onClickHref?: string }) {
  const cls = "ml-1.5 inline-flex h-[18px] items-center rounded-[5px] px-1.5 align-[1px] font-mono text-[11px] font-medium leading-[18px] no-underline";
  if (cite.kind === "resume")
    return (
      <a href={onClickHref ?? `#src-${cite.ref.toLowerCase()}`} title={`Resume line ${cite.ref}`} className={cx(cls, "bg-accent-weak text-accent-text")}>
        {cite.ref}
      </a>
    );
  if (cite.kind === "posting")
    return (
      <a href="#posting" title="From the job posting" className={cx(cls, "bg-surface-2 text-muted")}>
        JD
      </a>
    );
  if (cite.kind === "profile")
    return (
      <span title="From your profile or preferences" className={cx(cls, "bg-surface-2 text-muted")}>
        {cite.label}
      </span>
    );
  return (
    <span title={cite.note} className={cx(cls, "bg-bad text-on-bad")}>
      No source
    </span>
  );
}

/* ---------- Fit score ring ---------- */

export const scoreTone = (s: number) => (s >= 80 ? "var(--green)" : s >= 60 ? "var(--amber)" : "var(--red)");

export function ScoreRing({ score, size = 44, stroke = 4, showValue = true }: { score: number; size?: number; stroke?: number; showValue?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Fit score ${score} out of 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={scoreTone(score)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(c * score) / 100} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      {showValue && (
        <span aria-hidden className="absolute inset-0 flex items-center justify-center font-semibold tabular-nums" style={{ fontSize: Math.max(11, Math.round(size * 0.3)) }}>
          {score}
        </span>
      )}
    </div>
  );
}

/* ---------- Source and company marks (letter tiles, not real logos) ---------- */

const sourceStyle: Record<Source, [string, string, string]> = {
  Greenhouse: ["Gh", "#DDF3E6", "#14663D"],
  Lever: ["Lv", "#E6E9F0", "#2F3B52"],
  Adzuna: ["Az", "#E2ECFF", "#1C4DB5"],
};
export function SourceTile({ source, size = 22 }: { source: Source; size?: number }) {
  const [t, bg, fg] = sourceStyle[source];
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-md font-bold" style={{ width: size, height: size, background: bg, color: fg, fontSize: Math.max(9, size * 0.45) }}>
      {t}
    </span>
  );
}
export function SourceLabel({ source }: { source: Source }) {
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-muted">
      <SourceTile source={source} />
      {source}
    </span>
  );
}

const palette = ["#4F46E5", "#0E7490", "#9333EA", "#B45309", "#0F766E", "#BE123C", "#1D4ED8", "#15803D", "#C2410C", "#7C3AED"];
export function CompanyMark({ name, size = 36 }: { name: string; size?: number }) {
  const h = [...name].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center justify-center font-semibold text-white" style={{ width: size, height: size, borderRadius: size * 0.28, background: palette[h % palette.length], fontSize: size * 0.42 }}>
      {name[0]}
    </span>
  );
}

/* ---------- Layout primitives ---------- */

export function Card({ children, className, as: As = "section", ...rest }: { children: ReactNode; className?: string; as?: "section" | "div" | "article"; id?: string }) {
  return (
    <As className={cx("min-w-0 rounded-[14px] border border-line bg-surface p-6", className)} {...rest}>
      {children}
    </As>
  );
}

export function CardHeader({ title, sub, right, level = 2 }: { title: ReactNode; sub?: ReactNode; right?: ReactNode; level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="mb-[18px] flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <H className="text-base font-semibold leading-6">{title}</H>
        {sub && <p className="mt-1 text-[13px] leading-5 text-muted">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export const inputCls =
  "h-10 w-full min-w-0 rounded-[9px] border border-line-strong bg-surface px-3 text-sm text-fg outline-none placeholder:text-muted focus:border-accent focus:ring-3 focus:ring-accent-weak";

export function Field({ label, id, hint, prefix, ...rest }: { label: string; id: string; hint?: string; prefix?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </label>
      {prefix ? (
        <div className="flex h-10 items-center overflow-hidden rounded-[9px] border border-line-strong bg-surface focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-weak">
          <span className="pl-3 pr-2 text-sm text-muted">{prefix}</span>
          <input id={id} className="h-full min-w-0 flex-1 bg-transparent pr-3 text-sm outline-none" {...rest} />
        </div>
      ) : (
        <input id={id} className={inputCls} {...rest} />
      )}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function Select({ label, id, options, value, onChange }: { label?: string; id: string; options: string[]; value: string; onChange?: (v: string) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-[13px] font-medium">
          {label}
        </label>
      )}
      <select id={id} value={value} onChange={(e) => onChange?.(e.target.value)} className={inputCls}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx("relative h-[26px] w-11 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-line-strong")}
    >
      <span aria-hidden className={cx("absolute left-[3px] top-[3px] size-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-[18px]")} />
    </button>
  );
}

export function EmptyState({ icon, title, body, action }: { icon: IconName; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-[14px] border border-dashed border-line-strong px-6 py-10 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-xl bg-surface-2 text-muted">
        <Icon name={icon} size={22} />
      </span>
      <div className="text-[15px] font-semibold">{title}</div>
      <p className="max-w-xs text-[13px] leading-5 text-muted">{body}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span className={cx("skeleton block rounded-md", className)} />;
}

export function Notice({ tone, icon, children }: { tone: "accent" | "warn" | "bad" | "neutral" | "ok"; icon: IconName; children: ReactNode }) {
  const t = { accent: "bg-accent-weak text-accent-text", warn: "bg-warn-bg text-warn", bad: "bg-bad-bg text-bad border border-bad", neutral: "bg-surface-2 text-fg", ok: "bg-ok-bg text-ok" }[tone];
  return (
    <div className={cx("flex items-start gap-3 rounded-xl px-4 py-3.5 text-[13px] leading-5", t)}>
      <Icon name={icon} size={18} className="mt-px shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
