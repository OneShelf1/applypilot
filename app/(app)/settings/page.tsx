"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/icons";
import { PageBody, Topbar } from "@/components/shell";
import { Badge, Button, ButtonLink, Card, CardHeader, Field, Notice } from "@/components/ui";
import { useStore } from "@/lib/store";

const CONFIRM = "DELETE MY DATA";

const keys = [
  { name: "Anthropic API key", masked: "sk-ant-••••••••3f9a", ok: true, note: "Spend limit $10 / month" },
  { name: "Adzuna app ID", masked: "••••••42", ok: true, note: "Read-only search" },
  { name: "Adzuna app key", masked: "••••••••••d1", ok: true, note: "Read-only search" },
  { name: "Ollama endpoint", masked: "Not set", ok: false, note: "Only for Local AI" },
];

export default function Settings() {
  const { profile, jobs, apps, log, deleteEverything, toast } = useStore();
  const [typed, setTyped] = useState("");
  const router = useRouter();
  const match = typed.trim() === CONFIRM;

  const stored: { icon: IconName; label: string; n: string }[] = [
    { icon: "file", label: "Resume PDF and parsed profile", n: profile.name ? "Encrypted at rest" : "Deleted" },
    { icon: "sliders", label: "Preferences", n: "1 record" },
    { icon: "brief", label: "Jobs and fit scores", n: `${jobs.length} postings` },
    { icon: "pencil", label: "Drafts and form answers", n: `${apps.length} drafts` },
    { icon: "clock", label: "Activity log", n: `${log.length} entries` },
    { icon: "form", label: "Screenshots", n: "On your computer only" },
  ];

  return (
    <>
      <Topbar title="Settings & privacy" crumb="Setup" />
      <PageBody>
        <div className="flex flex-wrap items-start gap-6">
          <div className="flex min-w-0 flex-[3_1_600px] flex-col gap-5">
            <Card>
              <CardHeader title="Connected email" sub="Applications go out from your own mailbox, so recruiters hear from you, not a bot." right={<Badge tone="ok" icon="check" big>Connected</Badge>} />
              <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(200px,1fr))]">
                <Field id="s-from" label="Sending address" type="email" defaultValue={profile.email} />
                <Field id="s-host" label="SMTP server" defaultValue="smtp.gmail.com" />
                <Field id="s-port" label="Port" defaultValue="587 (STARTTLS)" />
                <Field id="s-pass" label="App password" type="password" defaultValue="••••••••••••••••" autoComplete="off" hint="Stored in the server's secret store. Never shown again." />
              </div>
              <div className="mt-[18px] flex flex-wrap gap-2.5">
                <Button variant="secondary" icon="mail" onClick={() => toast({ title: "Test email sent", body: `Check ${profile.email}. It came from your own mailbox.`, tone: "ok" })}>Send a test email to myself</Button>
                <Button variant="ghost">Disconnect</Button>
              </div>
            </Card>

            <Card>
              <CardHeader title="API keys" sub="Masked. Keys live in your host's secret store, never in the browser or the repo." />
              <div className="overflow-x-auto rounded-xl border border-line">
                <table className="w-full min-w-[680px] border-separate border-spacing-0 overflow-clip">
                  <thead>
                    <tr className="[&>th]:border-b [&>th]:border-line [&>th]:bg-surface-2 [&>th]:px-3.5 [&>th]:py-2.5 [&>th]:text-left [&>th]:text-xs [&>th]:font-semibold [&>th]:uppercase [&>th]:tracking-[0.04em] [&>th]:text-muted">
                      <th scope="col" style={{ width: "24%" }}>Key</th>
                      <th scope="col" style={{ width: "26%" }}>Value</th>
                      <th scope="col" style={{ width: "14%" }}>Status</th>
                      <th scope="col" style={{ width: "24%" }}>Notes</th>
                      <th scope="col" style={{ width: "12%" }}><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {keys.map((k) => (
                      <tr key={k.name} className="[&>*]:border-b [&>*]:border-line [&>*]:px-3.5 [&>*]:py-3 last:[&>*]:border-b-0">
                        <th scope="row" className="text-left font-medium">{k.name}</th>
                        <td><code className="whitespace-nowrap rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[13px]">{k.masked}</code></td>
                        <td><Badge tone={k.ok ? "ok" : "neutral"} dot>{k.ok ? "Active" : "Not configured"}</Badge></td>
                        <td className="text-[13px] text-muted">{k.note}</td>
                        <td className="text-right"><Button variant="secondary" size="sm">Replace</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Your data"
                sub="What ApplyPilot stores and where it goes."
                right={<Button variant="secondary" size="sm" icon="download" onClick={() => toast({ title: "Export ready", body: "applypilot-data.json is in your downloads.", tone: "ok" })}>Download my data</Button>}
              />
              <ul>
                {stored.map((s) => (
                  <li key={s.label} className="flex items-center gap-3 border-t border-line py-[11px]">
                    <span className="text-muted"><Icon name={s.icon} size={17} /></span>
                    <span className="flex-1">{s.label}</span>
                    <span className="text-[13px] text-muted">{s.n}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Notice tone="neutral" icon="shieldcheck">
                  Your resume is sent only to <strong>Claude</strong> (to parse, score and draft) and to <strong>the employer you approve</strong>. Nowhere else.
                </Notice>
              </div>
            </Card>

            <section id="delete" className="scroll-mt-6 rounded-[14px] border border-bad bg-surface p-6">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-bad-bg text-bad"><Icon name="trash" size={20} /></span>
                <div>
                  <h2 className="text-base font-semibold leading-6 text-bad">Delete all my data</h2>
                  <p className="mt-1 leading-[22px]">
                    Permanently deletes your resume, profile, preferences, jobs, drafts, activity log and connected keys, then signs you out. Applications already sent can&apos;t be unsent. This can&apos;t be undone.
                  </p>
                </div>
              </div>
              <div className="mt-5 flex max-w-[560px] flex-col gap-2">
                <label htmlFor="del-confirm" className="font-medium">
                  Type <code className="rounded-[5px] bg-bad-bg px-1.5 py-0.5 font-mono text-bad">{CONFIRM}</code> to confirm
                </label>
                <input
                  id="del-confirm"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={CONFIRM}
                  aria-describedby="del-hint"
                  className="h-11 w-full rounded-[10px] border border-line-strong bg-surface px-3.5 font-mono text-sm outline-none focus:border-bad"
                />
                <span id="del-hint" className="text-xs text-muted">{match ? "Confirmed. The button is now active." : "The button stays disabled until the text matches exactly."}</span>
              </div>
              <Button
                variant="danger"
                size="lg"
                icon="trash"
                disabled={!match}
                className="mt-[18px] min-h-[52px] rounded-xl font-semibold"
                onClick={() => {
                  deleteEverything();
                  setTyped("");
                  router.push("/");
                }}
              >
                Delete all my data
              </Button>
            </section>
          </div>

          <div className="min-w-0 flex-[1_1_260px] self-stretch">
            <Card className="lg:sticky lg:top-6">
              <h2 className="mb-3 text-[15px] font-semibold">Privacy note</h2>
              <ul className="flex list-disc flex-col gap-2 pl-[18px] text-[13px] leading-5">
                <li>Your resume is encrypted at rest.</li>
                <li>Nothing is sent without your approval on that exact application.</li>
                <li>At most 10 sends a day unless you change it.</li>
                <li>LinkedIn and Indeed are never automated.</li>
                <li>Screenshots stay on your computer.</li>
              </ul>
              <div className="mt-5 border-t border-line pt-4">
                <div className="text-[13px] text-muted">Signed in as</div>
                <div className="font-medium">{profile.email || "—"}</div>
                <div className="mt-3"><ButtonLink href="/" variant="secondary" size="sm" icon="logout">Sign out</ButtonLink></div>
              </div>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}
