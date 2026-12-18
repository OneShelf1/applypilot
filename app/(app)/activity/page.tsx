"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Badge, Button, Card, CompanyMark, EmptyState, Select, StatusBadge } from "@/components/ui";
import { isToday } from "@/lib/gate";
import { useStore } from "@/lib/store";
import type { LogEntry } from "@/lib/types";

function Thumb({ entry, label }: { entry: LogEntry; label: string }) {
  return (
    <figure className="w-[168px] shrink-0">
      <div role="img" aria-label={label} className="flex h-[108px] w-[168px] flex-col gap-1.5 overflow-hidden rounded-[9px] border border-line bg-surface-2 px-3 py-2.5">
        <span className="h-1.5 w-20 rounded-sm bg-fg/70" />
        {entry.kind === "blocked" ? (
          <span className="flex h-[30px] w-[140px] items-center justify-center rounded border border-dashed border-warn bg-warn-bg text-warn"><Icon name="shield" size={14} strokeWidth={2} /></span>
        ) : entry.method === "email" ? (
          [130, 124, 136, 90].map((w) => <span key={w} className="h-1 rounded-sm bg-line-strong" style={{ width: w }} />)
        ) : (
          [0, 1, 2].map((i) => <span key={i} className="h-3 w-[140px] rounded-sm border border-line-strong bg-surface" />)
        )}
        {entry.kind === "sent" && entry.method === "form" && (
          <span className="flex h-3.5 w-16 items-center gap-1 rounded-sm bg-ok px-1.5 text-bg"><Icon name="check" size={9} strokeWidth={3} /><span className="h-[3px] w-8 rounded-sm bg-bg/80" /></span>
        )}
      </div>
      <figcaption className="mt-1.5 flex items-center gap-1 text-[11px] text-muted"><Icon name="lock" size={12} />Saved on your computer</figcaption>
    </figure>
  );
}

export default function Activity() {
  const { log, apps, jobById, toast } = useStore();
  const [method, setMethod] = useState("All methods");
  const shown = log.filter((l) => method === "All methods" || (method === "Email" ? l.method === "email" : l.method === "form"));
  const groups = [
    { label: "Today", items: shown.filter((l) => isToday(l.at)) },
    { label: "Earlier", items: shown.filter((l) => !isToday(l.at)) },
  ].filter((g) => g.items.length);
  const sent = log.filter((l) => l.kind === "sent");

  return (
    <>
      <Topbar title="Activity log" crumb="Every send, who approved it, and how it went" />
      <PageBody>
        <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
          <Card className="p-[18px]"><div className="text-[13px] text-muted">Sent</div><div className="mt-1.5 text-[28px] font-semibold">{sent.length}</div></Card>
          <Card className="p-[18px]">
            <div className="text-[13px] text-muted">Approved by you</div>
            <div className="mt-1.5 flex items-center gap-2 text-[28px] font-semibold">{sent.length} of {sent.length}<span className="text-ok"><Icon name="usercheck" size={22} /></span></div>
          </Card>
          <Card className="p-[18px]"><div className="text-[13px] text-muted">By email · by form filler</div><div className="mt-1.5 text-[28px] font-semibold">{sent.filter((l) => l.method === "email").length} · {sent.filter((l) => l.method === "form").length}</div></Card>
          <Card className="p-[18px]"><div className="text-[13px] text-muted">Handed back to you</div><div className="mt-1.5 text-[28px] font-semibold">{log.filter((l) => l.kind === "blocked").length + apps.filter((a) => a.status === "manual").length}</div></Card>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-48"><Select id="a-m" label="Method" options={["All methods", "Email", "Form filler"]} value={method} onChange={setMethod} /></div>
          <div className="ml-auto">
            <Button variant="secondary" icon="download" onClick={() => toast({ title: "Log exported", body: "applypilot-activity.csv is in your downloads.", tone: "ok" })}>Export log (CSV)</Button>
          </div>
        </div>

        {groups.length === 0 && <EmptyState icon="clock" title="Nothing sent yet" body="Every application you approve shows up here with its method, time and a screenshot." />}

        {groups.map((g) => (
          <section key={g.label} aria-label={g.label}>
            <h2 className="mb-3.5 text-[15px] font-semibold">{g.label}</h2>
            <ol>
              {g.items.map((l, i) => {
                const app = apps.find((a) => a.id === l.appId);
                const job = app && jobById(app.jobId);
                return (
                  <li key={l.id} className="relative flex items-start">
                    {i < g.items.length - 1 && <span aria-hidden className="absolute bottom-[-14px] left-[70px] top-[26px] w-0.5 bg-line" />}
                    <time dateTime={l.at} className="w-[58px] shrink-0 pt-1 text-right text-xs font-medium tabular-nums text-muted">
                      {new Date(l.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    </time>
                    <span aria-hidden className={`mx-[18px] ml-1.5 mt-[7px] size-3 shrink-0 rounded-full shadow-[0_0_0_4px_var(--bg)] ${l.kind === "blocked" ? "bg-warn" : "bg-ok"}`} />
                    <Card className="mb-3.5 flex-1 p-[18px]">
                      <div className="flex flex-wrap items-start gap-5">
                        <Thumb entry={l} label={`Screenshot of the ${job?.company ?? ""} application`} />
                        <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge status={l.kind === "blocked" ? "manual" : "sent"} />
                            <Badge icon={l.method === "email" ? "mail" : "form"}>{l.method === "email" ? "Email" : "Form filler"}</Badge>
                          </div>
                          {job && (
                            <div className="flex items-center gap-2.5">
                              <CompanyMark name={job.company} size={28} />
                              <div><span className="text-[15px] font-semibold">{job.title}</span><span className="text-muted"> · {job.company}</span></div>
                            </div>
                          )}
                          <div className="text-[13px] leading-5">{l.detail}</div>
                          <div className="flex items-center gap-1.5 text-[13px] text-muted"><Icon name="usercheck" size={15} />{l.approval}</div>
                        </div>
                        <div className="flex flex-col items-end gap-2 text-right">
                          <span className="font-mono text-xs text-muted">{l.receipt}</span>
                          <Button variant="secondary" size="sm" icon="ext" onClick={() => toast({ title: "Screenshots stay on your computer", body: "Open it from the ApplyPilot folder the form filler created.", tone: "info" })}>Open screenshot</Button>
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </PageBody>
    </>
  );
}
