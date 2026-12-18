"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Button, ButtonLink, CompanyMark, EmptyState, ScoreRing, Select, SkillChip, SourceLabel, SourceTile, StatusBadge, cx } from "@/components/ui";
import { isToday } from "@/lib/gate";
import { useStore } from "@/lib/store";
import type { Source } from "@/lib/types";

const scoreOpts = { "Any score": 0, "60 and up": 60, "70 and up": 70, "80 and up": 80 } as const;
const dateOpts = { Today: 1, "Last 3 days": 3, "Last 7 days": 7 } as const;

export default function Jobs() {
  const { jobs, appForJob, draftFor } = useStore();
  const [q, setQ] = useState("");
  const [minScore, setMinScore] = useState<keyof typeof scoreOpts>("Any score");
  const [range, setRange] = useState<keyof typeof dateOpts>("Last 3 days");
  const [sort, setSort] = useState("Best fit");
  const [sources, setSources] = useState<Record<Source, boolean>>({ Adzuna: true, Greenhouse: true, Lever: true });

  const list = useMemo(() => {
    const since = Date.now() - dateOpts[range] * 86400000;
    const needle = q.trim().toLowerCase();
    return jobs
      .filter((j) => j.score >= scoreOpts[minScore])
      .filter((j) => sources[j.source])
      .filter((j) => (range === "Today" ? isToday(j.foundAt) : +new Date(j.foundAt) >= since))
      .filter((j) => !needle || [j.title, j.company, ...j.matched, ...j.gaps].some((s) => s.toLowerCase().includes(needle)))
      .sort((a, b) => (sort === "Best fit" ? b.score - a.score : +new Date(b.foundAt) - +new Date(a.foundAt)));
  }, [jobs, q, minScore, range, sort, sources]);

  return (
    <>
      <Topbar title="Jobs" crumb={`${jobs.filter((j) => isToday(j.foundAt)).length} found today · scored against your profile`} />
      <PageBody>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-0 flex-[1_1_240px] flex-col gap-1.5">
            <label htmlFor="j-q" className="text-[13px] font-medium">Search</label>
            <div className="flex h-10 items-center gap-2 rounded-[9px] border border-line-strong bg-surface px-3 text-muted focus-within:border-accent">
              <Icon name="search" size={16} />
              <input id="j-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, company or skill" className="min-w-0 flex-1 bg-transparent text-sm text-fg outline-none" />
            </div>
          </div>
          <div className="w-40"><Select id="j-score" label="Fit score" options={Object.keys(scoreOpts)} value={minScore} onChange={(v) => setMinScore(v as keyof typeof scoreOpts)} /></div>
          <div className="w-40"><Select id="j-date" label="Date found" options={Object.keys(dateOpts)} value={range} onChange={(v) => setRange(v as keyof typeof dateOpts)} /></div>
          <fieldset className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-[13px] font-medium">Source</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(sources) as Source[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sources[s]}
                  onClick={() => setSources({ ...sources, [s]: !sources[s] })}
                  className={cx(
                    "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium",
                    sources[s] ? "border-accent bg-accent-weak text-accent-text" : "border-line-strong bg-surface text-muted",
                  )}
                >
                  <SourceTile source={s} size={18} />
                  {s}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="w-36"><Select id="j-sort" label="Sort" options={["Best fit", "Newest"]} value={sort} onChange={setSort} /></div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-[13px] text-muted">
          <span><strong className="text-fg">{list.length}</strong> of {jobs.length} jobs</span>
          <span className="flex flex-wrap items-center gap-4">
            <Legend color="var(--green)">80+ strong fit</Legend>
            <Legend color="var(--amber)">60–79 partial</Legend>
            <Legend color="var(--red)">Under 60 weak</Legend>
            <span className="inline-flex items-center gap-1.5"><Icon name="info" size={15} />Matched skills come only from your saved resume.</span>
          </span>
        </div>

        {list.length === 0 ? (
          <EmptyState icon="search" title="No jobs match these filters" body="Try a lower fit score, a longer date range, or turn a source back on." action={<Button variant="secondary" size="sm" onClick={() => { setQ(""); setMinScore("Any score"); setRange("Last 7 days"); setSources({ Adzuna: true, Greenhouse: true, Lever: true }); }}>Clear filters</Button>} />
        ) : (
          <div className="overflow-x-auto rounded-[14px] border border-line bg-surface">
            <table className="w-full min-w-[1040px] border-separate border-spacing-0 overflow-clip">
              <thead>
                <tr className="[&>th]:border-b [&>th]:border-line [&>th]:bg-surface-2 [&>th]:px-4 [&>th]:py-3 [&>th]:text-left [&>th]:text-xs [&>th]:font-semibold [&>th]:uppercase [&>th]:tracking-[0.04em] [&>th]:text-muted">
                  <th scope="col" style={{ width: "7%" }}>Fit</th>
                  <th scope="col" style={{ width: "25%" }}>Role</th>
                  <th scope="col" style={{ width: "22%" }}>Matched &amp; gaps</th>
                  <th scope="col" style={{ width: "22%" }}>Why this score</th>
                  <th scope="col" style={{ width: "10%" }}>Source</th>
                  <th scope="col" style={{ width: "14%" }} className="!text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((j) => {
                  const app = appForJob(j.id);
                  return (
                    <tr key={j.id} className="align-top hover:bg-surface-2 [&>td]:border-b [&>td]:border-line [&>td]:p-4 last:[&>td]:border-b-0">
                      <td><ScoreRing score={j.score} /></td>
                      <td>
                        <div className="flex items-start gap-3">
                          <CompanyMark name={j.company} size={32} />
                          <div className="min-w-0">
                            <div className="font-semibold">{j.title}</div>
                            <div className="text-[13px] text-muted">{j.company} · {j.location}</div>
                            <div className="mt-0.5 text-xs text-muted">Found {isToday(j.foundAt) ? "today" : new Date(j.foundAt).toLocaleDateString([], { weekday: "long" })}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {j.matched.map((s) => <SkillChip key={s} name={s} kind="matched" />)}
                          {j.gaps.map((s) => <SkillChip key={s} name={s} kind="gap" />)}
                        </div>
                      </td>
                      <td className="text-[13px] leading-5">{j.reason}</td>
                      <td><SourceLabel source={j.source} /></td>
                      <td className="text-right">
                        {j.applyVia === "manual" ? (
                          <div className="flex flex-col items-end gap-1">
                            <ButtonLink href={j.applyUrl ?? "#"} external variant="secondary" size="sm" iconRight="ext">Apply by hand</ButtonLink>
                            <span className="text-xs text-warn">{j.manualReason}</span>
                          </div>
                        ) : !app ? (
                          <Button size="sm" icon="spark" onClick={() => draftFor(j.id)}>Draft application</Button>
                        ) : app.status === "drafted" ? (
                          <ButtonLink href={`/drafts/${app.id}`} variant="secondary" size="sm">Review draft</ButtonLink>
                        ) : (
                          <StatusBadge status={app.status} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="text-[13px] text-muted">Drafting never sends anything. Each draft waits in your approval queue.</p>
      </PageBody>
    </>
  );
}

function Legend({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}
