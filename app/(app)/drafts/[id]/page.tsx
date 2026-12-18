"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Dialog } from "@/components/dialog";
import { Icon } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Badge, Button, ButtonLink, Card, CardHeader, Cite, CompanyMark, EmptyState, ScoreRing, SourceLabel, StatusBadge, cx } from "@/components/ui";
import { unsupportedClaims } from "@/lib/gate";
import { resumeLines } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function DraftReview() {
  const { id } = useParams<{ id: string }>();
  const { appById, jobById, profile, prefs, sentToday, removeSentence, editSentence, approveAndSend, reject } = useStore();
  const app = appById(id);
  const job = app && jobById(app.jobId);

  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [attested, setAttested] = useState(false);

  if (!app || !job) {
    return (
      <>
        <Topbar title="Draft not found" crumb={<Link href="/queue" className="underline">Approval queue</Link>} />
        <PageBody>
          <EmptyState icon="inbox" title="This draft doesn't exist anymore" body="It may have been deleted. Nothing was sent." action={<ButtonLink href="/queue" variant="secondary" size="sm">Back to the queue</ButtonLink>} />
        </PageBody>
      </>
    );
  }

  const flags = unsupportedClaims(app);
  const locked = app.status !== "drafted";
  const canApprove = !locked && flags.length === 0 && !editing && app.method !== "manual";
  const cited = [...new Set(app.paragraphs.flatMap((p) => p.sentences).flatMap((s) => (s.cite.kind === "resume" ? [s.cite.ref] : [])).concat("R1"))].sort(
    (a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1)),
  );
  const willQueue = sentToday >= prefs.dailyCap;

  const gate =
    app.status === "sent"
      ? { title: `Sent ${app.sentAt ? new Date(app.sentAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""} with your approval`, sub: "Logged in your activity log." }
      : app.status === "approved"
        ? { title: "Approved, waiting for tomorrow's cap", sub: "Cancel it from the approval queue." }
        : app.status === "rejected"
          ? { title: "Rejected. Nothing was sent.", sub: "Restore it from the approval queue." }
          : flags.length
            ? { title: `Resolve ${flags.length} flagged sentence${flags.length > 1 ? "s" : ""} to approve`, sub: "Nothing is sent until you confirm." }
            : editing
              ? { title: "Finish editing to approve", sub: "Citations are checked again when you're done." }
              : { title: "Ready for your decision", sub: "Nothing is sent until you confirm." };

  const send = () => {
    const ok = approveAndSend(app.id, { userConfirmed: true, attested });
    if (ok) setConfirmOpen(false);
  };

  return (
    <>
      <Topbar title="Review draft" crumb={<><Link href="/queue" className="text-accent-text underline">Approval queue</Link> / {job.company}</>} />
      <PageBody>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={app.status} big />
          {flags.length > 0 ? (
            <Badge tone="bad" icon="alert" big>{flags.length} unsupported claim{flags.length > 1 ? "s" : ""}</Badge>
          ) : (
            <Badge tone="ok" icon="shieldcheck" big>Every claim traced to your resume</Badge>
          )}
          <Badge tone="neutral" icon={app.method === "email" ? "mail" : "form"} big>
            {app.method === "email" ? `Send by email from ${profile.email}` : `Form filler on your computer · ${job.source}`}
          </Badge>
          <span className="ml-auto text-[13px] text-muted">
            Drafted {new Date(app.draftedAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · AI: {prefs.provider === "off" ? "off (template)" : prefs.provider === "local" ? "local model" : "Claude"}
          </span>
        </div>

        <div className="flex flex-wrap items-start gap-6">
          {/* Left: the posting */}
          <div className="min-w-0 flex-[5_1_380px] self-stretch">
            <Card id="posting" className="lg:sticky lg:top-6">
              <div className="flex items-start gap-3.5">
                <CompanyMark name={job.company} size={44} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-semibold leading-[26px]">{job.title}</h2>
                  <div className="text-[13px] text-muted">{job.company} · {job.location}{job.salary && ` · ${job.salary}`}</div>
                </div>
                <ScoreRing score={job.score} size={52} stroke={5} />
              </div>
              <div className="mb-[18px] mt-3.5 flex flex-wrap items-center gap-2.5">
                <SourceLabel source={job.source} />
                <a href="#" className="ml-auto inline-flex items-center gap-1 text-[13px] text-accent-text underline">Original posting<Icon name="ext" size={14} /></a>
              </div>
              <div className="mb-5 rounded-[10px] bg-surface-2 px-3.5 py-3 text-[13px] leading-5">
                <strong>Why {job.score}:</strong> {job.reason}
              </div>
              {job.about && (
                <>
                  <h3 className="mb-2 font-semibold">About the role</h3>
                  <p className="mb-5 leading-[22px]">{job.about}</p>
                </>
              )}
              <h3 className="mb-2.5 font-semibold">What they&apos;re looking for</h3>
              <ul className="mb-5 flex flex-col gap-2">
                {(job.requirements ?? [...job.matched.map((t) => ({ text: t, matched: true })), ...job.gaps.map((t) => ({ text: t, matched: false }))]).map((r) => (
                  <li key={r.text} className="flex gap-2.5 leading-[22px]">
                    <span className={cx("mt-[3px]", r.matched ? "text-ok" : "text-warn")}>
                      <Icon name={r.matched ? "check" : "gap"} size={15} strokeWidth={2.3} label={r.matched ? "On your resume" : "Not on your resume"} />
                    </span>
                    {r.text}
                  </li>
                ))}
              </ul>
              {job.recipient && (
                <>
                  <h3 className="mb-2 font-semibold">How to apply</h3>
                  <p className="leading-[22px]">Email {job.recipient} with a cover letter and resume.</p>
                </>
              )}
            </Card>
          </div>

          {/* Right: the letter */}
          <div className="flex min-w-0 flex-[7_1_560px] flex-col gap-5">
            <Card>
              <CardHeader
                title="Cover letter"
                right={
                  <div className="flex flex-wrap items-center gap-3.5 text-xs text-muted">
                    <span className="inline-flex items-center"><Cite cite={{ kind: "resume", ref: "R5" }} onClickHref="#src-r5" /><span className="ml-1.5">resume line</span></span>
                    <span className="inline-flex items-center"><Cite cite={{ kind: "posting" }} /><span className="ml-1.5">from the posting</span></span>
                    <span className="inline-flex items-center"><Cite cite={{ kind: "none", note: "" }} /><span className="ml-1.5">flagged, can&apos;t be sent</span></span>
                  </div>
                }
              />
              <div className="flex flex-col gap-3.5">
                {editing && (
                  <div className="flex items-center gap-2.5 rounded-[10px] bg-accent-weak px-3.5 py-2.5 text-[13px] text-accent-text">
                    <Icon name="pencil" size={16} />
                    <span className="flex-1">Editing. Change wording, not facts: citations and the fact-check run again when you finish.</span>
                    <Button variant="secondary" size="sm" onClick={() => setEditing(false)}>Done editing</Button>
                  </div>
                )}
                <article className={cx("flex flex-col gap-4 rounded-xl bg-bg px-[22px] py-5 text-[15px] leading-7", editing ? "border-2 border-accent" : "border border-line")}>
                  <p>{app.greeting}</p>
                  {app.paragraphs.map((p) => (
                    <p key={p.id}>
                      {p.sentences.map((s) => (
                        <span key={s.id}>
                          {editing && s.cite.kind !== "none" ? (
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={(e) => editSentence(app.id, s.id, e.currentTarget.textContent ?? s.text)}
                              className="rounded px-0.5 outline-none focus:bg-accent-weak"
                            >
                              {s.text}
                            </span>
                          ) : s.cite.kind === "none" ? (
                            <span className="rounded-[3px] bg-bad-bg px-0.5 shadow-[inset_0_-2px_0_var(--red)]">{s.text}</span>
                          ) : (
                            s.text
                          )}
                          <Cite cite={s.cite} />{" "}
                        </span>
                      ))}
                    </p>
                  ))}
                  <p className="whitespace-pre-line">
                    {app.signoff}
                    <Cite cite={{ kind: "resume", ref: "R1" }} />
                  </p>
                </article>

                {!locked &&
                  flags.map((s) => (
                    <div key={s.id} role="alert" className="flex flex-wrap items-start gap-3 rounded-xl border border-bad bg-bad-bg px-4 py-3.5">
                      <span className="mt-0.5 text-bad"><Icon name="alert" strokeWidth={2} /></span>
                      <div className="min-w-0 flex-[1_1_280px] leading-[21px]">
                        <strong className="text-bad">Fact-checker: unsupported claim</strong>
                        <div>{s.cite.kind === "none" ? s.cite.note : ""} Remove the sentence, or add evidence to your profile first.</div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="danger" size="sm" icon="trash" onClick={() => removeSentence(app.id, s.id)}>Remove sentence</Button>
                        <ButtonLink href="/onboarding" variant="secondary" size="sm">Edit profile</ButtonLink>
                      </div>
                    </div>
                  ))}
              </div>
            </Card>

            <Card>
              <CardHeader level={3} title="Form answers" sub="Pre-filled from your profile and preferences." />
              {app.answers.map((a) => (
                <div key={a.id} className="flex flex-col gap-1.5 border-t border-line py-3.5">
                  <div className="text-[13px] font-medium text-muted">{a.question}</div>
                  <div className="leading-[22px]">
                    {a.answer}
                    <Cite cite={a.cite} />
                  </div>
                </div>
              ))}
            </Card>

            <Card>
              <CardHeader level={3} title="Resume lines cited" sub={`${cited.length} lines from your saved resume`} />
              <ul>
                {cited.map((ref) => (
                  <li key={ref} id={`src-${ref.toLowerCase()}`} className="flex scroll-mt-24 items-baseline gap-2.5 border-t border-line py-2.5 text-[13px] leading-5 target:bg-accent-weak">
                    <span className="w-9 shrink-0 font-mono text-xs font-medium text-accent-text">{ref}</span>
                    <span>{resumeLines[ref]}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface px-5 py-4 shadow-card">
              <div className="flex min-w-0 flex-[1_1_260px] items-center gap-2.5 text-[13px] leading-[19px]">
                <span className="text-ok"><Icon name="usercheck" size={20} strokeWidth={1.9} /></span>
                <span>
                  <strong>{gate.title}</strong>
                  <br />
                  <span className="text-muted">{gate.sub}</span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="danger-ghost" icon="x" disabled={locked} onClick={() => reject(app.id)}>Reject</Button>
                <Button variant="secondary" icon="pencil" disabled={locked} onClick={() => setEditing(!editing)}>{editing ? "Done editing" : "Edit"}</Button>
                <Button icon="send" disabled={!canApprove} onClick={() => { setAttested(false); setConfirmOpen(true); }}>Approve &amp; send</Button>
              </div>
            </div>
          </div>
        </div>
      </PageBody>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} labelledBy="cf-title">
        <div className="flex items-start gap-3.5">
          <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-accent-weak text-accent-text"><Icon name="send" size={20} /></span>
          <div>
            <h2 id="cf-title" className="text-lg font-semibold leading-[26px]">{willQueue ? "Approve this application?" : "Send this application?"}</h2>
            <p className="mt-0.5 text-muted">{willQueue ? "Today's cap is reached, so it sends first thing tomorrow." : "This can't be unsent. Please check the details."}</p>
          </div>
        </div>
        <dl className="mt-[18px]">
          <Row k="Role" v={`${job.title}, ${job.company}`} />
          {app.method === "email" ? (
            <>
              <Row k="To" v={job.recipient ?? "The employer"} />
              <Row k="From" v={`${profile.email} (your mailbox, SMTP)`} />
            </>
          ) : (
            <Row k="How" v={`Form filler opens the ${job.source} form on your computer. You click Submit.`} />
          )}
          <Row k="Attached" v="Cover letter, form answers, resume PDF" />
          <Row k="Daily cap" v={willQueue ? `${sentToday} of ${prefs.dailyCap} used · queued for tomorrow` : `This is send ${sentToday + 1} of ${prefs.dailyCap} today`} />
        </dl>
        <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-surface-2 p-3.5 leading-[21px]">
          <input type="checkbox" checked={attested} onChange={(e) => setAttested(e.target.checked)} className="mt-0.5 size-[18px] shrink-0 accent-[var(--accent)]" />
          <span>I&apos;ve read this application, and everything in it is true about me.</span>
        </label>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button icon="send" disabled={!attested} onClick={send}>{willQueue ? "Yes, approve" : "Yes, send application"}</Button>
        </div>
      </Dialog>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-3 border-t border-line py-2.5">
      <dt className="w-[110px] shrink-0 text-muted">{k}</dt>
      <dd className="min-w-0 flex-1">{v}</dd>
    </div>
  );
}
