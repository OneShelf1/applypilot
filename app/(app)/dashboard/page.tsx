"use client";

import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Button, ButtonLink, Card, CardHeader, EmptyState, ScoreRing, SourceTile, StatusBadge, type Tone } from "@/components/ui";
import { isToday, unsupportedClaims } from "@/lib/gate";
import { useStore } from "@/lib/store";

const toneBg: Record<Tone, string> = {
  ok: "bg-ok-bg text-ok",
  warn: "bg-warn-bg text-warn",
  bad: "bg-bad-bg text-bad",
  accent: "bg-accent-weak text-accent-text",
  info: "bg-info-bg text-info",
  neutral: "bg-surface-2 text-muted",
};

export default function Dashboard() {
  const { jobs, apps, log, sentToday, prefs, profile, jobById, toast } = useStore();
  const drafted = apps.filter((a) => a.status === "drafted");
  const flagged = drafted.filter((a) => unsupportedClaims(a).length > 0).length;
  const avg = jobs.length ? Math.round(jobs.reduce((s, j) => s + j.score, 0) / jobs.length) : 0;
  const strong = jobs.filter((j) => j.score >= 80).length;
  const top = [...jobs].sort((a, b) => b.score - a.score).slice(0, 3);
  const greeting = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
  const dateLabel = new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  const feed: { icon: IconName; tone: Tone; title: string; what: string; meta: string; at: string }[] = [
    ...log.map((l) => {
      const app = apps.find((a) => a.id === l.appId);
      const job = app && jobById(app.jobId);
      return {
        icon: (l.kind === "blocked" ? "shield" : l.method === "email" ? "send" : "form") as IconName,
        tone: (l.kind === "blocked" ? "warn" : "ok") as Tone,
        title: l.kind === "blocked" ? "Form blocked automation, handed to you" : l.method === "email" ? "You approved and sent" : "Form filled, you clicked Submit",
        what: job ? `${job.title} · ${job.company}` : "Application",
        meta: l.detail,
        at: l.at,
      };
    }),
    ...drafted.map((a) => {
      const job = jobById(a.jobId)!;
      const f = unsupportedClaims(a).length;
      return {
        icon: (f ? "alert" : "pencil") as IconName,
        tone: (f ? "bad" : "accent") as Tone,
        title: f ? `Fact-checker flagged ${f} sentence` : "Draft ready for review",
        what: `${job.title} · ${job.company}`,
        meta: f ? "Waiting for your edit" : "Every claim traced to your resume",
        at: a.draftedAt,
      };
    }),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 7);

  return (
    <>
      <Topbar title={`${greeting}${profile.name ? `, ${profile.name.split(" ")[0]}` : ""}`} crumb={dateLabel} />
      <PageBody>
        {drafted.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 rounded-[14px] bg-accent-weak px-5 py-4">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-accent text-on-accent">
              <Icon name="inbox" size={20} />
            </span>
            <div className="min-w-0 flex-[1_1_300px]">
              <div className="text-[15px] font-semibold">
                {drafted.length} draft{drafted.length > 1 ? "s are" : " is"} waiting for your review
              </div>
              <div className="text-[13px] text-muted">
                Nothing is sent until you approve it.
                {flagged > 0 && ` ${flagged} draft${flagged > 1 ? "s have" : " has"} a sentence the fact-checker couldn't trace.`}
              </div>
            </div>
            <ButtonLink href="/queue" iconRight="chev">Review queue</ButtonLink>
          </div>
        )}

        <section aria-label="Today" className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
          <Stat label="Jobs found today" icon="search" value={jobs.filter((j) => isToday(j.foundAt)).length} sub="From Adzuna, Greenhouse and Lever" />
          <Stat label="Avg match score" icon="spark" value={avg} sub={`Across ${jobs.length} postings · ${strong} scored 80+`} lead={<ScoreRing score={avg} size={38} showValue={false} />} />
          <Stat label="Pending approvals" icon="inbox" value={drafted.length} sub={<Link href="/queue" className="text-accent-text underline">Open the queue</Link>} />
          <Card className="p-5">
            <div className="flex items-center justify-between text-[13px] font-medium text-muted">
              Sent today <Icon name="send" size={17} />
            </div>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="text-[32px] font-semibold leading-[38px] tracking-tight tabular-nums">{sentToday}</span>
              <span className="text-[15px] text-muted">/ {prefs.dailyCap} cap</span>
            </div>
            <div aria-hidden className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${prefs.dailyCap}, minmax(0, 1fr))` }}>
              {Array.from({ length: prefs.dailyCap }, (_, i) => (
                <span key={i} className={`h-2 rounded-[3px] ${i < sentToday ? "bg-accent" : "bg-surface-2"}`} />
              ))}
            </div>
            <div className="mt-2 text-[13px] text-muted">{Math.max(0, prefs.dailyCap - sentToday)} left today · resets at midnight</div>
          </Card>
        </section>

        <div className="flex flex-wrap items-start gap-5">
          <Card className="flex-[3_1_480px]">
            <CardHeader title="Recent activity" right={<Link href="/activity" className="text-[13px] text-accent-text underline">Full log</Link>} />
            {feed.length === 0 ? (
              <EmptyState icon="clock" title="No activity yet" body="After tomorrow's 7:00 AM search, new jobs and drafts show up here." />
            ) : (
              <ul>
                {feed.map((f, i) => (
                  <li key={i} className="flex items-start gap-3.5 border-t border-line py-3.5">
                    <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] ${toneBg[f.tone]}`}>
                      <Icon name={f.icon} size={16} strokeWidth={2} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{f.title}</div>
                      <div className="text-[13px]">{f.what}</div>
                      <div className="mt-0.5 text-xs text-muted">{f.meta}</div>
                    </div>
                    <time dateTime={f.at} className="whitespace-nowrap text-xs tabular-nums text-muted">
                      {isToday(f.at) ? new Date(f.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "Yesterday"}
                    </time>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="flex min-w-0 flex-[2_1_320px] flex-col gap-5">
            <Card>
              <div className="flex items-center gap-3">
                <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-accent-weak text-accent-text">
                  <Icon name="clock" size={20} />
                </span>
                <div>
                  <div className="text-[13px] text-muted">Next daily search</div>
                  <div className="text-lg font-semibold">Tomorrow, {prefs.searchTime}</div>
                </div>
              </div>
              <ul className="my-4 flex flex-col gap-1.5 text-[13px] text-muted">
                <li className="flex items-center gap-2">
                  <SourceTile source="Adzuna" size={18} />
                  <SourceTile source="Greenhouse" size={18} />
                  <SourceTile source="Lever" size={18} />
                  <span>
                    {Object.values(prefs.sources).filter(Boolean).length} sources · {prefs.roles.length} roles · {prefs.locations.length} locations{prefs.remote && " + remote"}
                  </span>
                </li>
                <li>Reads each site at 1 request per second.</li>
              </ul>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" icon="refresh" onClick={() => toast({ title: "Search started", body: "Reading 3 sources at 1 request per second. New drafts will wait for you.", tone: "info" })}>
                  Search now
                </Button>
                <ButtonLink href="/preferences" variant="ghost" size="sm">Edit schedule</ButtonLink>
              </div>
            </Card>
            <Card>
              <CardHeader title="Top matches" right={<Link href="/jobs" className="text-[13px] text-accent-text underline">All jobs</Link>} />
              <ul>
                {top.map((j) => {
                  const app = apps.find((a) => a.jobId === j.id);
                  return (
                    <li key={j.id} className="flex items-center gap-3 border-t border-line py-2.5">
                      <ScoreRing score={j.score} size={36} stroke={3.5} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{j.title}</div>
                        <div className="text-xs text-muted">{j.company}</div>
                      </div>
                      {app && <StatusBadge status={app.status} />}
                    </li>
                  );
                })}
              </ul>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}

function Stat({ label, icon, value, sub, lead }: { label: string; icon: IconName; value: number; sub: React.ReactNode; lead?: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between text-[13px] font-medium text-muted">
        {label} <Icon name={icon} size={17} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        {lead}
        <span className="text-[32px] font-semibold leading-[38px] tracking-tight tabular-nums">{value}</span>
      </div>
      <div className="mt-1.5 text-[13px] text-muted">{sub}</div>
    </Card>
  );
}
