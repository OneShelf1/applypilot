"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Button, ButtonLink, Card, CardHeader, Field, Notice, Select, Switch, cx } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { AiProvider, Preferences, Source } from "@/lib/types";

const sourceInfo: Record<Source, { code: string; bg: string; fg: string; desc: string }> = {
  Adzuna: { code: "Az", bg: "#E2ECFF", fg: "#1C4DB5", desc: "Job ad aggregator. Lists jobs; you apply on the employer's site." },
  Greenhouse: { code: "Gh", bg: "#DDF3E6", fg: "#14663D", desc: "Public job boards. We fill the hosted form; you click Submit." },
  Lever: { code: "Lv", bg: "#E6E9F0", fg: "#2F3B52", desc: "Public postings. We fill the hosted form; you click Submit." },
};

const providers: { id: AiProvider; name: string; tag: string; desc: string }[] = [
  { id: "claude", name: "Claude", tag: "Recommended", desc: "Best scoring and letters, with a fact-check pass. About $3–6 a month at default limits." },
  { id: "local", name: "Local (Ollama)", tag: "Free", desc: "Runs on your computer. Slower, weaker letters; needs 16 GB of RAM." },
  { id: "off", name: "Off", tag: "", desc: "Keyword scoring and a fill-in template. You write each letter." },
];

function ChipInput({ id, label, values, onChange }: { id: string; label: string; values: string[]; onChange: (v: string[]) => void }) {
  const [draft, setDraft] = useState("");
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-medium">{label}</label>
      <div className="flex flex-wrap items-center gap-2 rounded-[10px] border border-line-strong bg-surface p-1.5 focus-within:border-accent">
        {values.map((v) => (
          <span key={v} className="inline-flex h-8 items-center gap-1 rounded-full bg-surface-2 pl-3 pr-1 text-[13px] font-medium">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))} className="inline-flex size-6 items-center justify-center rounded-full text-muted hover:text-fg">
              <Icon name="x" size={13} strokeWidth={2} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              e.preventDefault();
              if (!values.includes(draft.trim())) onChange([...values, draft.trim()]);
              setDraft("");
            }
          }}
          placeholder="Type and press Enter"
          className="h-8 min-w-[140px] flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted"
        />
      </div>
    </div>
  );
}

export default function PreferencesPage() {
  const { prefs, setPrefs, toast } = useStore();
  const [p, setP] = useState<Preferences>(prefs);
  const set = <K extends keyof Preferences>(k: K, v: Preferences[K]) => setP({ ...p, [k]: v });
  const activeSources = Object.values(p.sources).filter(Boolean).length;

  return (
    <>
      <Topbar title="Preferences" crumb="Setup" />
      <PageBody>
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex min-w-0 flex-[3_1_560px] flex-col gap-5">
            <Card>
              <CardHeader title="What you're looking for" sub="Used to search and to score every posting." />
              <div className="flex flex-col gap-5">
                <ChipInput id="p-roles" label="Target roles" values={p.roles} onChange={(v) => set("roles", v)} />
                <ChipInput id="p-locs" label="Locations" values={p.locations} onChange={(v) => set("locations", v)} />
                <div className="flex items-center justify-between gap-4 rounded-xl border border-line px-4 py-3.5">
                  <div>
                    <div className="font-medium">Include remote roles</div>
                    <div className="text-[13px] text-muted">Remote (US) postings are searched alongside your locations.</div>
                  </div>
                  <Switch checked={p.remote} onChange={(v) => set("remote", v)} label="Include remote roles" />
                </div>
                <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
                  <Field
                    id="p-sal"
                    label="Minimum salary"
                    prefix="$"
                    inputMode="numeric"
                    value={p.salaryMin.toLocaleString("en-US")}
                    onChange={(e) => set("salaryMin", Number(e.target.value.replace(/\D/g, "")) || 0)}
                    hint="Postings that list less are hidden. Unlisted salaries still show."
                  />
                  <Select id="p-cur" label="Currency and period" options={["USD per year", "USD per hour"]} value="USD per year" />
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader title="Job sources" sub="Read-only. We never post to these sites on your behalf." />
              {(Object.keys(sourceInfo) as Source[]).map((s) => {
                const i = sourceInfo[s];
                return (
                  <div key={s} className="flex items-center gap-3.5 border-t border-line py-3.5">
                    <span aria-hidden className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] text-[13px] font-bold" style={{ background: i.bg, color: i.fg }}>{i.code}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{s}</div>
                      <div className="text-[13px] text-muted">{i.desc}</div>
                    </div>
                    <Switch checked={p.sources[s]} onChange={(v) => set("sources", { ...p.sources, [s]: v })} label={`Search ${s}`} />
                  </div>
                );
              })}
              <Notice tone="warn" icon="hand">
                <strong>LinkedIn and Indeed are never automated.</strong> When a posting links there, it lands in{" "}
                <Link href="/queue" className="underline">Needs manual</Link> with an “Apply by hand” link.
              </Notice>
            </Card>

            <div className="flex flex-wrap gap-5">
              <Card className="flex-[1_1_300px]">
                <CardHeader title="Daily limits" sub="A hard ceiling. Approving more just queues them for tomorrow." />
                <div className="mb-2.5 flex items-center justify-between gap-4">
                  <label htmlFor="p-cap" className="font-medium">Applications per day</label>
                  <span className="text-[22px] font-semibold tabular-nums">{p.dailyCap}<span className="text-[13px] font-medium text-muted"> / day</span></span>
                </div>
                <input id="p-cap" type="range" min={1} max={25} value={p.dailyCap} onChange={(e) => set("dailyCap", Number(e.target.value))} className="h-6 w-full accent-[var(--accent)]" />
                <div className="flex justify-between text-xs tabular-nums text-muted"><span>1</span><span>Default 10</span><span>25</span></div>
                <ul className="mt-[18px] flex flex-col gap-2 text-[13px] text-muted">
                  <li className="flex items-center gap-2"><Icon name="usercheck" size={16} />Each one still needs your Approve click.</li>
                  <li className="flex items-center gap-2"><Icon name="clock" size={16} />Reading job lists is limited to 1 request per second per site.</li>
                </ul>
              </Card>
              <Card className="flex-[1_1_300px]">
                <CardHeader title="Daily search" />
                <div className="flex flex-col gap-4">
                  <Select id="p-time" label="Run at" options={["6:00 AM", "7:00 AM", "8:00 AM", "12:00 PM"]} value={p.searchTime} onChange={(v) => set("searchTime", v)} />
                  <Select id="p-dig" label="Email me a digest" options={["After each search", "Never"]} value="After each search" />
                </div>
              </Card>
            </div>

            <Card>
              <CardHeader title="AI provider" sub="Every AI call goes through this one switch." />
              <fieldset>
                <legend className="sr-only">AI provider</legend>
                <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
                  {providers.map((pr) => (
                    <label key={pr.id} className={cx("flex cursor-pointer flex-col gap-1.5 rounded-xl p-4", p.provider === pr.id ? "border-2 border-accent bg-accent-weak" : "border border-line bg-surface")}>
                      <span className="flex items-center gap-2">
                        <input type="radio" name="provider" checked={p.provider === pr.id} onChange={() => set("provider", pr.id)} className="size-4 accent-[var(--accent)]" />
                        <span className="font-semibold">{pr.name}</span>
                        {pr.tag && <span className="ml-auto text-[11px] font-semibold uppercase text-accent-text">{pr.tag}</span>}
                      </span>
                      <span className="text-[13px] leading-[19px] text-muted">{pr.desc}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <p className="mt-3.5 flex items-center gap-2 text-[13px] text-muted">
                <Icon name="shieldcheck" size={16} />
                {p.provider === "off" ? "With AI off, nothing is checked automatically. Read every letter closely." : "The fact-checker runs on every draft and flags claims your resume doesn't support."}
              </p>
            </Card>
          </div>

          <div className="min-w-0 flex-[1_1_280px] self-stretch">
            <Card className="lg:sticky lg:top-6">
              <h2 className="mb-3.5 text-[15px] font-semibold">What happens tomorrow</h2>
              <ol className="flex flex-col gap-3.5 text-[13px] leading-5">
                <li className="flex gap-2.5"><span className="text-accent-text"><Icon name="clock" size={16} /></span><span>At <strong>{p.searchTime}</strong> we search <strong>{activeSources} source{activeSources === 1 ? "" : "s"}</strong> for {p.roles.length} roles in {p.locations.length} locations{p.remote && ", plus remote (US)"}.</span></li>
                <li className="flex gap-2.5"><span className="text-accent-text"><Icon name="spark" size={16} /></span><span>{p.provider === "off" ? "Keyword matching scores each posting; letters start from a template you fill in." : p.provider === "local" ? "Your local model scores each posting and drafts letters on your computer." : "Claude scores each posting, drafts letters, then fact-checks them."}</span></li>
                <li className="flex gap-2.5"><span className="text-accent-text"><Icon name="inbox" size={16} /></span><span>Drafts wait in your <Link href="/queue" className="text-accent-text underline">approval queue</Link>.</span></li>
                <li className="flex gap-2.5"><span className="text-ok"><Icon name="usercheck" size={16} /></span><span>You approve each one. At most <strong>{p.dailyCap}</strong> are sent per day.</span></li>
              </ol>
              <div className="mt-5 flex flex-col gap-2.5">
                <Button icon="check" full onClick={() => { setPrefs(p); toast({ title: "Preferences saved", body: `Tomorrow's ${p.searchTime} search will use them.`, tone: "ok" }); }}>Save preferences</Button>
                <ButtonLink href="/dashboard" variant="ghost" full>Back to dashboard</ButtonLink>
              </div>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}
