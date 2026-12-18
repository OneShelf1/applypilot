"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useStore } from "@/lib/store";
import { Icon, type IconName } from "./icons";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme";
import { cx } from "./ui";

const nav: { group: string; items: { href: string; label: string; icon: IconName; count?: "jobs" | "pending" }[] }[] = [
  {
    group: "Workflow",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: "dash" },
      { href: "/jobs", label: "Jobs", icon: "brief", count: "jobs" },
      { href: "/queue", label: "Approval queue", icon: "inbox", count: "pending" },
      { href: "/activity", label: "Activity log", icon: "clock" },
    ],
  },
  {
    group: "Setup",
    items: [
      { href: "/onboarding", label: "Profile & resume", icon: "user" },
      { href: "/preferences", label: "Preferences", icon: "sliders" },
      { href: "/settings", label: "Settings & privacy", icon: "shield" },
    ],
  },
];

const providerLabel = { claude: "Claude", local: "Local (Ollama)", off: "Off" } as const;

export function Sidebar() {
  const path = usePathname();
  const { jobs, apps, prefs } = useStore();
  const pending = apps.filter((a) => a.status === "drafted").length;
  const active = (href: string) => path === href || path.startsWith(href + "/") || (href === "/queue" && path.startsWith("/drafts"));
  return (
    <aside className="flex min-w-0 flex-col gap-6 border-b border-line bg-surface p-3 md:sticky md:top-0 md:h-screen md:w-[248px] md:shrink-0 md:border-b-0 md:border-r md:px-3.5 md:py-5">
      <Link href="/" aria-label="ApplyPilot home" className="px-2">
        <Logo />
      </Link>
      <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col md:gap-5 md:overflow-visible">
        {nav.map((g) => (
          <div key={g.group} className="flex gap-1 md:flex-col">
            <div className="hidden px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted md:block">{g.group}</div>
            {g.items.map((it) => {
              const on = active(it.href);
              const count = it.count === "jobs" ? jobs.length : it.count === "pending" ? pending : undefined;
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  aria-current={on ? "page" : undefined}
                  className={cx(
                    "flex min-h-[38px] items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition-colors",
                    on ? "bg-accent-weak text-accent-text" : "text-muted hover:bg-surface-2 hover:text-fg",
                  )}
                >
                  <Icon name={it.icon} />
                  <span>{it.label}</span>
                  {count !== undefined && count > 0 && (
                    <span className={cx("ml-auto rounded-full px-[7px] py-px text-xs font-semibold", it.count === "pending" ? "bg-accent text-on-accent" : "bg-surface-2 text-muted")}>{count}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="mt-auto hidden flex-col gap-2.5 rounded-xl border border-line bg-bg p-3.5 md:flex">
        <div className="flex items-center gap-2 text-[13px] font-semibold text-ok">
          <Icon name="usercheck" strokeWidth={2} />
          Human approval: always on
        </div>
        <p className="text-xs leading-[18px] text-muted">Nothing is sent until you click Approve on that exact application.</p>
        <div className="flex flex-col gap-1.5 border-t border-line pt-2.5 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <Icon name="spark" size={14} />
            AI provider: {providerLabel[prefs.provider]}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="shieldcheck" size={14} />
            {prefs.provider === "off" ? "Fact-checker off (AI off)" : "Fact-checker on every draft"}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="lock" size={14} />
            Resume encrypted at rest
          </span>
        </div>
      </div>
    </aside>
  );
}

export function CapMeter() {
  const { sentToday, prefs } = useStore();
  const pct = Math.min(100, (sentToday / prefs.dailyCap) * 100);
  const full = sentToday >= prefs.dailyCap;
  return (
    <div className="flex items-center gap-3 rounded-[10px] border border-line bg-surface px-3.5 py-[7px]" title="Daily application cap">
      <span className={full ? "text-bad" : "text-accent-text"}>
        <Icon name="send" size={17} />
      </span>
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline gap-1.5 text-xs text-muted">
          Sent today
          <strong className="text-[13px] tabular-nums text-fg">
            {sentToday} / {prefs.dailyCap}
          </strong>
        </div>
        <div role="progressbar" aria-label="Daily cap used" aria-valuemin={0} aria-valuemax={prefs.dailyCap} aria-valuenow={sentToday} className="h-1.5 w-[120px] overflow-hidden rounded-full bg-surface-2">
          <div className={cx("h-full rounded-full transition-[width]", full ? "bg-bad" : "bg-accent")} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export function Topbar({ title, crumb }: { title: ReactNode; crumb?: ReactNode }) {
  const { prefs, profile } = useStore();
  const initials = profile.name
    .split(" ")
    .map((x) => x[0])
    .join("")
    .slice(0, 2) || "?";
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line bg-surface px-4 py-3.5 md:px-8">
      <div className="min-w-0 flex-[1_1_260px]">
        {crumb && <div className="text-xs text-muted">{crumb}</div>}
        <h1 className="mt-0.5 text-xl font-semibold leading-7 tracking-tight">{title}</h1>
      </div>
      <CapMeter />
      <div className="hidden h-[46px] items-center gap-2 rounded-[10px] border border-line bg-surface px-3.5 text-xs text-muted sm:flex">
        <Icon name="clock" size={16} />
        <span>
          Next search
          <br />
          <strong className="text-[13px] text-fg">Tomorrow, {prefs.searchTime}</strong>
        </span>
      </div>
      <ThemeToggle />
      <span role="img" aria-label={`Signed in as ${profile.name || "you"}`} className="inline-flex size-9 items-center justify-center rounded-full bg-accent-weak text-[13px] font-semibold text-accent-text">
        {initials}
      </span>
    </header>
  );
}

export function PageBody({ children }: { children: ReactNode }) {
  return <main className="flex w-full max-w-[1280px] flex-col gap-6 px-4 pb-14 pt-7 md:px-8">{children}</main>;
}
