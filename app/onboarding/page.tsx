"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { Badge, Button, ButtonLink, Card, CardHeader, Cite, Field, Notice, Skeleton, cx } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Profile } from "@/lib/types";

const steps = ["Resume", "Profile", "Preferences", "First search"];

export default function Onboarding() {
  const { profile, setProfile, toast } = useStore();
  const [p, setP] = useState<Profile>(profile);
  const [file, setFile] = useState<{ name: string; size: string } | null>({ name: "maya-chen-resume.pdf", size: "184 KB" });
  const [parsing, setParsing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [skill, setSkill] = useState("");
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const accept = (f?: File) => {
    if (!f) return;
    if (f.type !== "application/pdf") return toast({ title: "That isn't a PDF", body: "Upload your resume as a PDF up to 5 MB.", tone: "bad" });
    if (f.size > 5 * 1024 * 1024) return toast({ title: "File too large", body: "Resumes can be up to 5 MB.", tone: "bad" });
    setFile({ name: f.name, size: `${Math.round(f.size / 1024)} KB` });
    setParsing(true);
    // Placeholder for POST /api/resume → Claude parse. The sample profile stands in for the result.
    setTimeout(() => setParsing(false), 1400);
  };

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => {
    setP({ ...p, [k]: v });
    setSaved(false);
  };
  const addSkill = () => {
    const v = skill.trim();
    if (v && !p.skills.includes(v)) set("skills", [...p.skills, v]);
    setSkill("");
  };

  return (
    <div className="min-h-screen">
      <header className="flex flex-wrap items-center gap-4 border-b border-line bg-surface px-4 py-4 md:px-8">
        <Link href="/" aria-label="ApplyPilot home"><Logo /></Link>
        <ol aria-label="Setup progress" className="mx-auto hidden items-center gap-2.5 md:flex">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2.5" aria-current={i === 1 ? "step" : undefined}>
              {i > 0 && <span aria-hidden className="h-px w-8 bg-line-strong" />}
              <span
                className={cx(
                  "inline-flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                  i === 0 ? "bg-accent text-on-accent" : i === 1 ? "border-2 border-accent text-accent-text" : "border border-line-strong text-muted",
                )}
              >
                {i === 0 ? <Icon name="check" size={14} strokeWidth={2.5} /> : i + 1}
              </span>
              <span className={cx("text-[13px] font-medium", i > 1 && "text-muted")}>{s}</span>
            </li>
          ))}
        </ol>
        <div className="ml-auto flex items-center gap-2.5 md:ml-0">
          <ThemeToggle />
          <Link href="/dashboard" className="text-[13px] text-muted underline">Skip for now</Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1120px] flex-col gap-6 px-4 pb-16 pt-9 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold leading-9 tracking-tight">Your resume, read carefully</h1>
            <p className="mt-1.5 max-w-[620px] text-[15px] leading-6 text-muted">Claude parses it once. You correct anything it got wrong. Cover letters can only cite what you save here.</p>
          </div>
          <Badge tone="ok" icon="lock" big>Encrypted at rest</Badge>
        </div>

        <div className="flex flex-wrap gap-5">
          <label
            htmlFor="resume-file"
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); accept(e.dataTransfer.files[0]); }}
            className={cx(
              "flex min-w-0 flex-[2_1_420px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-colors",
              dragging ? "border-accent bg-accent-weak" : "border-line-strong bg-surface",
            )}
          >
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-accent-weak text-accent-text"><Icon name="upload" size={24} /></span>
            <span className="text-base font-semibold">Drag your resume PDF here</span>
            <span className="text-[13px] text-muted">or <span className="font-medium text-accent-text underline">browse files</span> · PDF up to 5 MB</span>
            <input ref={input} id="resume-file" type="file" accept="application/pdf" className="sr-only" onChange={(e) => accept(e.target.files?.[0])} />
          </label>
          {file && (
            <Card className="flex-[1_1_300px] p-5">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-10 items-end justify-center rounded-md bg-bad-bg pb-1.5 text-[10px] font-bold text-bad">PDF</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{file.name}</div>
                  <div className="text-xs text-muted">{file.size}</div>
                </div>
              </div>
              {parsing ? (
                <div className="mt-4 flex flex-col gap-2" aria-busy="true" aria-label="Parsing your resume">
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ) : (
                <ul className="mt-4 flex flex-col gap-2 text-[13px]">
                  <li className="flex items-center gap-2"><span className="text-ok"><Icon name="check" size={16} strokeWidth={2.2} /></span>Uploaded and encrypted</li>
                  <li className="flex items-center gap-2"><span className="text-ok"><Icon name="check" size={16} strokeWidth={2.2} /></span>Parsed into your profile</li>
                  <li className="flex items-center gap-2"><span className="text-warn"><Icon name="alert" size={16} strokeWidth={2} /></span>2 fields need your check</li>
                </ul>
              )}
              <div className="mt-4"><Button variant="secondary" size="sm" icon="refresh" onClick={() => input.current?.click()}>Replace file</Button></div>
            </Card>
          )}
        </div>

        <Notice tone="accent" icon="spark">
          <strong>Check every field.</strong> Tags like <Cite cite={{ kind: "resume", ref: "R4" }} onClickHref="#exp" /> are resume line numbers. Cover letters cite them, so what you fix here is what employers read.
        </Notice>

        <div className="flex flex-wrap gap-5">
          <Card className="flex-[3_1_520px]">
            <CardHeader title="Basics" sub="Shown at the top of every application." />
            <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
              <Field id="f-name" label="Full name" value={p.name} onChange={(e) => set("name", e.target.value)} />
              <Field id="f-head" label="Headline" value={p.headline} onChange={(e) => set("headline", e.target.value)} />
              <Field id="f-email" label="Email" type="email" value={p.email} onChange={(e) => set("email", e.target.value)} />
              <Field id="f-phone" label="Phone" type="tel" value={p.phone} onChange={(e) => set("phone", e.target.value)} />
              <Field id="f-loc" label="Location" value={p.location} onChange={(e) => set("location", e.target.value)} hint="Check: parsed from “Bay Area”" />
              <Field id="f-link" label="Portfolio or GitHub" value={p.link} onChange={(e) => set("link", e.target.value)} />
            </div>
          </Card>

          <Card className="flex-[2_1_340px]">
            <CardHeader title="Skills" sub="Only these can appear as matched skills." right={<span className="text-[13px] text-muted">{p.skills.length} skills</span>} />
            <div className="flex flex-wrap gap-2">
              {p.skills.map((s) => (
                <span key={s} className="inline-flex h-8 items-center gap-1 rounded-full bg-accent-weak pl-3 pr-1 text-[13px] font-medium text-accent-text">
                  {s}
                  <button type="button" aria-label={`Remove ${s}`} onClick={() => set("skills", p.skills.filter((x) => x !== s))} className="inline-flex size-6 items-center justify-center rounded-full">
                    <Icon name="x" size={14} strokeWidth={2} />
                  </button>
                </span>
              ))}
            </div>
            <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); addSkill(); }}>
              <label htmlFor="f-skill" className="sr-only">Add a skill</label>
              <input id="f-skill" value={skill} onChange={(e) => setSkill(e.target.value)} placeholder="Add a skill" className="h-10 min-w-0 flex-1 rounded-[9px] border border-line-strong bg-surface px-3 text-sm outline-none focus:border-accent" />
              <Button type="submit" variant="secondary" icon="plus">Add</Button>
            </form>
            <p className="mt-3 text-xs text-muted">Add only skills you can show evidence for. The fact-checker flags letters that claim more.</p>
          </Card>
        </div>

        <div className="flex flex-wrap gap-5">
          <Card id="exp" className="flex-[2_1_520px]">
            <CardHeader title="Experience" sub="Most recent first. Each bullet is one citable resume line." right={<Button variant="secondary" size="sm" icon="plus">Add role</Button>} />
            <ol>
              {p.experience.map((e, i) => (
                <li key={e.id} className="relative pb-7 pl-8">
                  {i < p.experience.length - 1 && <span aria-hidden className="absolute -bottom-1.5 left-[7px] top-[22px] w-0.5 bg-line" />}
                  <span aria-hidden className={cx("absolute left-0 top-1 size-4 rounded-full border-[3px] bg-surface", i === 0 ? "border-accent" : "border-line-strong")} />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                    <div>
                      <div className="text-[15px] font-semibold">{e.title}</div>
                      <div className="text-[13px] text-muted">{e.company} · {e.location}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] tabular-nums text-muted">{e.dates}</span>
                      <button type="button" aria-label={`Edit ${e.title} at ${e.company}`} className="inline-flex size-8 items-center justify-center rounded-lg text-muted hover:bg-surface-2">
                        <Icon name="pencil" size={16} />
                      </button>
                    </div>
                  </div>
                  <ul className="mt-2.5 flex flex-col gap-1.5">
                    {e.lines.map((l) => (
                      <li key={l.ref} className="flex items-baseline gap-1 leading-[22px]">
                        <span className="flex-1">{l.text}</span>
                        <Cite cite={{ kind: "resume", ref: l.ref }} onClickHref="#exp" />
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </Card>

          <Card className="flex-[1_1_300px] self-start">
            <CardHeader title="Education" />
            {p.education.map((ed) => (
              <div key={ed.degree} className="flex items-start gap-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-surface-2 text-muted"><Icon name="file" /></span>
                <div className="flex-1">
                  <div className="text-[15px] font-semibold">{ed.degree}</div>
                  <div className="text-[13px] text-muted">{ed.school} · {ed.dates}</div>
                  {ed.note && <div className="mt-2 text-[13px]">{ed.note}{ed.ref && <Cite cite={{ kind: "resume", ref: ed.ref }} onClickHref="#exp" />}</div>}
                </div>
              </div>
            ))}
            <div className="mt-4"><Button variant="ghost" size="sm" icon="plus">Add education</Button></div>
            <div className="mt-5">
              <Notice tone="warn" icon="alert"><strong>Check:</strong> graduation year was unclear in the PDF. Confirm 2017 is right.</Notice>
            </div>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-line bg-surface px-5 py-4">
          <span className="inline-flex items-center gap-2 text-[13px] text-muted">
            <Icon name="lock" size={16} />
            {saved ? "Saved · encrypted at rest" : "Not saved yet · nothing is used until you save"}
          </span>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="ghost" onClick={() => { setP(profile); setSaved(false); }}>Discard changes</Button>
            <Button icon="check" onClick={() => { setProfile(p); setSaved(true); toast({ title: "Profile saved", body: "Encrypted at rest. Cover letters will cite these lines.", tone: "ok" }); }}>Save profile</Button>
            <ButtonLink href="/preferences" variant="secondary" iconRight="chev">Next: preferences</ButtonLink>
          </div>
        </div>
      </main>
    </div>
  );
}
