import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { Badge, ButtonLink, Card, Cite, CompanyMark, ScoreRing, SkillChip, StatusBadge } from "@/components/ui";

const values: { icon: IconName; title: string; body: string; demo: React.ReactNode }[] = [
  {
    icon: "spark",
    title: "AI match scores",
    body: "Every posting gets a 0–100 fit score, the skills you match, the gaps you don't, and a one-line reason you can check.",
    demo: (
      <div className="flex items-center gap-2">
        <ScoreRing score={87} size={32} stroke={3} />
        <SkillChip name="Figma" kind="matched" />
        <SkillChip name="Storybook" kind="gap" />
      </div>
    ),
  },
  {
    icon: "quote",
    title: "Honest cover letters",
    body: "Each sentence is tagged with the resume line it came from. A second AI pass flags anything it can't trace, in red, before you can send.",
    demo: (
      <p className="text-[13px]">
        Led a WCAG audit across 40 screens.
        <Cite cite={{ kind: "resume", ref: "R6" }} onClickHref="#" />
      </p>
    ),
  },
  {
    icon: "usercheck",
    title: "You approve every send",
    body: "Drafts wait in your queue. Nothing goes out without your click on that exact application, and never more than your daily cap.",
    demo: (
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge status="drafted" />
        <StatusBadge status="approved" />
        <StatusBadge status="sent" />
      </div>
    ),
  },
];

const steps: { icon: IconName; title: string; body: string; gate?: boolean }[] = [
  { icon: "upload", title: "Upload your resume", body: "Claude parses it once; you correct every field." },
  { icon: "search", title: "We search daily at 7 AM", body: "Adzuna, Greenhouse and Lever, one request per second." },
  { icon: "spark", title: "Claude scores and drafts", body: "Fit scores, then letters that cite your resume." },
  { icon: "usercheck", title: "You review and approve", body: "The approval gate. Nothing sends without you.", gate: true },
];

const never: { icon: IconName; title: string; body: string }[] = [
  { icon: "x", title: "Never invents skills, degrees, dates or employers", body: "If it isn't on your resume, it isn't in your letter." },
  { icon: "hand", title: "Never automates LinkedIn or Indeed", body: "You get a link and apply by hand, so your accounts stay safe." },
  { icon: "shield", title: "Never solves CAPTCHAs or hides the bot", body: "If a form blocks automation, it's handed back to you." },
  { icon: "lock", title: "Never shares your resume beyond Claude and the employer you approve", body: "Encrypted at rest. One button deletes it all." },
];

export default function Landing() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 md:px-10">
      <header className="flex flex-wrap items-center gap-4 py-5">
        <Logo />
        <nav aria-label="Site" className="ml-10 hidden gap-7 text-sm md:flex">
          <a href="#how" className="text-muted hover:text-fg">How it works</a>
          <a href="#rules" className="text-muted hover:text-fg">What we never do</a>
          <Link href="/settings" className="text-muted hover:text-fg">Privacy</Link>
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          <ThemeToggle />
          <ButtonLink href="/onboarding">Sign in</ButtonLink>
        </div>
      </header>

      <section className="flex flex-wrap items-center gap-14 pb-20 pt-12 md:pt-[72px]">
        <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-6">
          <div>
            <Badge tone="accent" icon="usercheck" big>
              Every application approved by you
            </Badge>
          </div>
          <h1 className="text-[40px] font-bold leading-[46px] tracking-[-0.035em] md:text-6xl md:leading-[64px]">
            Apply smarter,
            <br />
            never blindly
          </h1>
          <p className="max-w-[520px] text-lg leading-[30px] text-muted">
            ApplyPilot finds jobs that fit your resume, drafts cover letters where every sentence cites your real experience, and waits for your click before anything is sent.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/onboarding" iconRight="chev">Sign in to get started</ButtonLink>
            <ButtonLink href="/drafts/a-1042" variant="secondary">See a draft review</ButtonLink>
          </div>
          <div className="flex flex-wrap gap-5 text-[13px] text-muted">
            <span className="inline-flex items-center gap-1.5"><Icon name="lock" size={15} />Resume encrypted at rest</span>
            <span className="inline-flex items-center gap-1.5"><Icon name="send" size={15} />10 sends a day by default</span>
            <span className="inline-flex items-center gap-1.5"><Icon name="trash" size={15} />Delete everything in one click</span>
          </div>
        </div>

        <div className="min-w-0 max-w-[520px] flex-[1_1_420px]">
          <Card className="rounded-[18px] p-[22px] shadow-card">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <CompanyMark name="Northwind Labs" size={40} />
              <div className="min-w-0 flex-1">
                <div className="text-[15px] font-semibold">Senior Frontend Engineer</div>
                <div className="text-[13px] text-muted">Northwind Labs · Remote (US) · via Greenhouse</div>
              </div>
              <ScoreRing score={92} size={48} />
            </div>
            <div className="flex flex-wrap gap-1.5 py-3.5">
              <SkillChip name="React" kind="matched" />
              <SkillChip name="TypeScript" kind="matched" />
              <SkillChip name="Accessibility" kind="matched" />
              <SkillChip name="Storybook" kind="gap" />
            </div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.06em] text-muted">Cover letter · draft</div>
            <p className="mb-2.5 leading-6">
              At Fieldnote I rebuilt our editor in React and TypeScript, cutting load time by 38%.
              <Cite cite={{ kind: "resume", ref: "R5" }} onClickHref="#" />
            </p>
            <p className="mb-2.5 leading-6">
              I ran our WCAG 2.1 AA audit across 40 screens.
              <Cite cite={{ kind: "resume", ref: "R6" }} onClickHref="#" />
            </p>
            <p className="leading-6">
              <span className="rounded-[3px] bg-bad-bg px-0.5 shadow-[inset_0_-2px_0_var(--red)]">I led our migration to Kubernetes.</span>
              <Cite cite={{ kind: "none", note: "Not on your resume" }} />
            </p>
            <div className="mt-2.5 flex items-center gap-2 rounded-[10px] bg-bad-bg px-3 py-2.5 text-[13px] leading-[18px] text-bad">
              <Icon name="alert" size={16} strokeWidth={2} />
              Fact-checker: no resume line supports this. Remove it before sending.
            </div>
            <div className="mt-[18px] flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs text-muted"><Icon name="usercheck" size={15} />Waiting for you</span>
              <div className="flex gap-2">
                <ButtonLink href="/drafts/a-1042" variant="secondary" size="sm">Reject</ButtonLink>
                <ButtonLink href="/drafts/a-1042" size="sm" icon="send">Approve &amp; send</ButtonLink>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section aria-label="Why ApplyPilot" className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(280px,1fr))]">
        {values.map((v) => (
          <Card key={v.title} className="p-[26px]">
            <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-accent-weak text-accent-text">
              <Icon name={v.icon} size={20} />
            </span>
            <h3 className="mb-2 mt-[18px] text-[17px] font-semibold leading-6">{v.title}</h3>
            <p className="mb-4 leading-[22px] text-muted">{v.body}</p>
            {v.demo}
          </Card>
        ))}
      </section>

      <section id="how" className="pt-[72px]">
        <h2 className="mb-2 text-[28px] font-semibold leading-9 tracking-tight">How it works</h2>
        <p className="mb-6 text-[15px] text-muted">Automation does the searching and drafting. You make every decision that leaves your inbox.</p>
        <ol className="flex flex-wrap gap-4">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className={`flex min-w-0 flex-[1_1_220px] flex-col gap-2.5 rounded-[14px] p-5 ${s.gate ? "border-2 border-accent bg-accent-weak" : "border border-line bg-surface"}`}
            >
              <div className="flex items-center justify-between text-accent-text">
                <Icon name={s.icon} size={20} />
                <span className={`text-[11px] font-semibold uppercase tracking-[0.06em] ${s.gate ? "text-accent-text" : "text-muted"}`}>{s.gate ? "Approval gate" : `Step ${i + 1}`}</span>
              </div>
              <div className="text-[15px] font-semibold">{s.title}</div>
              <div className="text-[13px] leading-5 text-muted">{s.body}</div>
            </li>
          ))}
        </ol>
      </section>

      <section id="rules" className="flex flex-wrap gap-10 pt-[72px]">
        <div className="flex-[1_1_300px]">
          <h2 className="mb-2.5 text-[28px] font-semibold leading-9 tracking-tight">What ApplyPilot will never do</h2>
          <p className="text-[15px] leading-6 text-muted">These rules are built into the product, not settings you can switch off by accident.</p>
        </div>
        <ul className="flex-[2_1_480px]">
          {never.map((n) => (
            <li key={n.title} className="flex items-start gap-3.5 border-t border-line py-[18px]">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-2">
                <Icon name={n.icon} size={17} />
              </span>
              <div>
                <div className="text-[15px] font-semibold">{n.title}</div>
                <div className="mt-0.5 text-muted">{n.body}</div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 flex flex-wrap items-center justify-between gap-6 rounded-[20px] border border-line bg-surface p-8 md:p-12">
        <div>
          <h2 className="mb-1.5 text-[26px] font-semibold leading-[34px] tracking-tight">Ready when you are</h2>
          <p className="text-[15px] text-muted">Upload a resume, set your preferences, and review your first drafts tomorrow morning.</p>
        </div>
        <ButtonLink href="/onboarding" iconRight="chev">Sign in</ButtonLink>
      </section>
      <footer className="flex flex-wrap justify-between gap-4 py-10 text-[13px] text-muted">
        <span>ApplyPilot · Built with Claude</span>
        <span className="flex gap-5">
          <Link href="/settings" className="text-accent-text underline">Privacy note</Link>
          <Link href="/settings#delete" className="text-accent-text underline">Delete my data</Link>
        </span>
      </footer>
    </div>
  );
}
