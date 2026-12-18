"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Button, ButtonLink, CompanyMark, ScoreRing, StatusBadge, cx } from "@/components/ui";
import { isToday, unsupportedClaims } from "@/lib/gate";
import { useStore } from "@/lib/store";
import type { AppStatus, Application } from "@/lib/types";

const columns: { status: AppStatus; sub: string }[] = [
  { status: "drafted", sub: "Waiting for your review" },
  { status: "approved", sub: "Sends in order, within your cap" },
  { status: "sent", sub: "Sent with your approval" },
  { status: "rejected", sub: "Not sent" },
  { status: "manual", sub: "We can't send these for you" },
];

export default function Queue() {
  const { apps, jobById, cancelApproval, restore, markAppliedByHand, sentToday, prefs, toast } = useStore();
  const [tab, setTab] = useState<AppStatus>("drafted");
  const firstDraft = apps.find((a) => a.status === "drafted");

  const Meta = ({ icon, children, tone }: { icon: IconName; children: React.ReactNode; tone?: string }) => (
    <div className="flex items-center gap-1.5 text-xs text-muted">
      <span className={tone}><Icon name={icon} size={14} strokeWidth={2} /></span>
      <span>{children}</span>
    </div>
  );

  const card = (a: Application) => {
    const job = jobById(a.jobId)!;
    const flags = unsupportedClaims(a).length;
    const t = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "");
    const border = a.status === "manual" ? "border-t-[3px] border-t-warn" : a.status === "drafted" && flags ? "border-t-[3px] border-t-bad" : "";
    return (
      <article key={a.id} className={cx("flex flex-col gap-2.5 rounded-xl border border-line bg-surface p-3.5", border)}>
        <div className="flex items-start gap-2.5">
          <CompanyMark name={job.company} size={30} />
          <div className="min-w-0 flex-1">
            <div className="font-semibold leading-[19px]">{job.title}</div>
            <div className="text-xs text-muted">{job.company}</div>
          </div>
          <ScoreRing score={job.score} size={32} stroke={3} />
        </div>
        {a.status === "drafted" && (
          <>
            {flags ? <Meta icon="alert" tone="text-bad">{flags} unsupported claim{flags > 1 ? "s" : ""}</Meta> : <Meta icon="shieldcheck" tone="text-ok">Every claim traced</Meta>}
            <Meta icon={a.method === "email" ? "mail" : "form"}>{a.method === "email" ? "Email" : `Form filler · ${job.source}`} · drafted {t(a.draftedAt)}</Meta>
          </>
        )}
        {a.status === "approved" && (
          <>
            <Meta icon="usercheck" tone="text-info">Approved by you, {t(a.approvedAt)}</Meta>
            <Meta icon="clock">{sentToday >= prefs.dailyCap ? "Cap reached · sends tomorrow" : `Sending next · ${sentToday + 1} of ${prefs.dailyCap}`}</Meta>
          </>
        )}
        {a.status === "sent" && <Meta icon={a.method === "email" ? "mail" : a.method === "form" ? "form" : "hand"}>{a.method === "manual" ? "Applied by hand" : a.method === "email" ? "Email" : "Form filler · you clicked Submit"} · {isToday(a.sentAt) ? t(a.sentAt) : "earlier"}</Meta>}
        {a.status === "rejected" && <Meta icon="x">{a.rejectReason ? `You: “${a.rejectReason}”` : "Rejected by you"}</Meta>}
        {a.status === "manual" && (
          <>
            <Meta icon={job.manualReason?.includes("CAPTCHA") ? "shield" : "hand"} tone="text-warn">{job.manualReason}</Meta>
            <Meta icon="file">Your letter and answers are ready to copy</Meta>
          </>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-2.5">
          {a.status === "drafted" && <ButtonLink href={`/drafts/${a.id}`} size="sm">Review</ButtonLink>}
          {a.status === "approved" && <Button variant="secondary" size="sm" onClick={() => cancelApproval(a.id)}>Cancel send</Button>}
          {a.status === "sent" && <Link href="/activity" className="text-[13px] text-accent-text underline">View log &amp; screenshot</Link>}
          {a.status === "rejected" && <Button variant="ghost" size="sm" onClick={() => restore(a.id)}>Restore</Button>}
          {a.status === "manual" && (
            <>
              <ButtonLink href={job.applyUrl ?? "#"} external variant="secondary" size="sm" iconRight="ext">Apply by hand</ButtonLink>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const text = [a.greeting, ...a.paragraphs.map((p) => p.sentences.map((s) => s.text).join(" ")), a.signoff].join("\n\n");
                  navigator.clipboard?.writeText(text);
                  toast({ title: "Letter copied", body: "Paste it into the employer's form.", tone: "info" });
                }}
              >
                Copy letter
              </Button>
              <Button variant="ghost" size="sm" onClick={() => markAppliedByHand(a.id)}>Mark applied</Button>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <>
      <Topbar title="Approval queue" crumb={`${apps.length} applications`} />
      <PageBody>
        <div className="flex flex-wrap items-center gap-4 rounded-[14px] border border-line bg-surface px-5 py-4">
          <span className="text-ok"><Icon name="usercheck" size={22} strokeWidth={1.8} /></span>
          <p className="min-w-0 flex-[1_1_360px] leading-[21px]">
            <strong>Every application stops here.</strong>{" "}
            <span className="text-muted">Approved items send one at a time, up to your daily cap ({sentToday} of {prefs.dailyCap} used). Anything we can&apos;t send honestly goes to Needs manual.</span>
          </p>
          {firstDraft && <ButtonLink href={`/drafts/${firstDraft.id}`} size="sm" iconRight="chev">Review next draft</ButtonLink>}
        </div>

        {/* Tabs on small screens, kanban on large screens */}
        <div role="tablist" aria-label="Queue status" className="flex gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1 lg:hidden">
          {columns.map((c) => (
            <button
              key={c.status}
              role="tab"
              aria-selected={tab === c.status}
              onClick={() => setTab(c.status)}
              className={cx("h-10 shrink-0 rounded-[9px] px-3 text-sm font-medium", tab === c.status ? "bg-surface text-fg shadow-sm" : "text-muted")}
            >
              {({ drafted: "Drafted", approved: "Approved", sent: "Sent", rejected: "Rejected", manual: "Needs manual" } as const)[c.status]} {apps.filter((a) => a.status === c.status).length}
            </button>
          ))}
        </div>

        <div className="grid items-start gap-3.5 lg:grid-cols-5">
          {columns.map((c) => {
            const items = apps.filter((a) => a.status === c.status);
            return (
              <section key={c.status} aria-label={c.status} className={cx("min-w-0 flex-col gap-2.5 rounded-[14px] bg-surface-2 p-2.5 lg:flex", tab === c.status ? "flex" : "hidden")}>
                <header className="flex items-center gap-2 px-1 pt-1">
                  <StatusBadge status={c.status} />
                  <span className="text-[13px] font-semibold tabular-nums text-muted">{items.length}</span>
                </header>
                <div className="px-1 pb-1 text-xs text-muted">{c.sub}</div>
                {items.length === 0 ? <div className="rounded-xl border border-dashed border-line-strong px-3 py-6 text-center text-xs text-muted">Nothing here</div> : items.map(card)}
              </section>
            );
          })}
        </div>
      </PageBody>
    </>
  );
}
