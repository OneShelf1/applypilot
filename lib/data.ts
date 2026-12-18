/**
 * Sample data so the frontend runs on its own. Every person, company and address here is
 * made up. Replace these with calls to the FastAPI backend once it exists.
 */
import type { Application, Job, LogEntry, Preferences, Profile } from "./types";

const today = (h: number, m: number) => {
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const daysAgo = (n: number, h: number, m: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};

export const profile: Profile = {
  name: "Maya Chen",
  headline: "Frontend Engineer",
  email: "maya.chen@example.com",
  phone: "+1 (510) 555-0142",
  location: "Oakland, CA",
  link: "github.com/mayachen",
  skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "GraphQL", "Node.js", "Accessibility (WCAG)", "Jest", "Figma", "Postgres"],
  experience: [
    {
      id: "e1",
      title: "Senior Frontend Engineer",
      company: "Fieldnote",
      location: "Oakland, CA",
      dates: "Mar 2022 – Present",
      lines: [
        { ref: "R4", text: "Lead frontend for a collaborative notes app used by teams of 5–500." },
        { ref: "R5", text: "Rebuilt the editor in React and TypeScript; cut load time by 38%." },
        { ref: "R6", text: "Ran a WCAG 2.1 AA audit and fixed every blocking issue across 40 screens." },
      ],
    },
    {
      id: "e2",
      title: "Frontend Engineer",
      company: "Brightwave",
      location: "San Francisco, CA",
      dates: "Jun 2019 – Feb 2022",
      lines: [
        { ref: "R8", text: "Built the shared React component library used by four product teams." },
        { ref: "R9", text: "Moved the marketing site to Next.js; Lighthouse performance from 54 to 96." },
      ],
    },
    {
      id: "e3",
      title: "Junior Web Developer",
      company: "Kestrel Health",
      location: "Sacramento, CA",
      dates: "Aug 2017 – May 2019",
      lines: [{ ref: "R11", text: "Built patient intake forms in React with Jest test coverage." }],
    },
  ],
  education: [{ degree: "B.S. Computer Science", school: "UC Davis", dates: "2013 – 2017", ref: "R14", note: "Graduated with honors" }],
};

export const resumeLines: Record<string, string> = {
  R1: "Maya Chen · Oakland, CA · maya.chen@example.com · github.com/mayachen",
  ...Object.fromEntries(profile.experience.flatMap((e) => e.lines.map((l) => [l.ref, `${l.text} (${e.company})`]))),
  R14: "B.S. Computer Science, UC Davis, 2013–2017, graduated with honors.",
};

export const preferences: Preferences = {
  roles: ["Frontend Engineer", "Senior Frontend Engineer", "UI Engineer"],
  locations: ["Oakland, CA", "San Francisco, CA"],
  remote: true,
  salaryMin: 150000,
  sources: { Adzuna: true, Greenhouse: true, Lever: true },
  dailyCap: 10,
  provider: "claude",
  searchTime: "7:00 AM",
};

export const jobs: Job[] = [
  {
    id: "northwind-sfe",
    title: "Senior Frontend Engineer",
    company: "Northwind Labs",
    location: "Remote (US)",
    salary: "$160k–$190k",
    source: "Greenhouse",
    foundAt: today(7, 2),
    score: 92,
    matched: ["React", "TypeScript", "Next.js", "Accessibility"],
    gaps: [],
    reason: "Matches your React and Next.js lead work at Fieldnote and your WCAG audit. Seniority fits 7 years.",
    applyVia: "email",
    recipient: "careers@northwind.example",
    about:
      "Northwind builds design tools for product teams. You'll own the canvas editor's frontend, from performance to accessibility, and mentor two engineers.",
    requirements: [
      { text: "5+ years building production React apps in TypeScript", matched: true },
      { text: "Experience with Next.js or similar frameworks", matched: true },
      { text: "A track record of accessibility work (WCAG 2.1 AA)", matched: true },
      { text: "Built or maintained a shared component library", matched: true },
      { text: "Familiar with Storybook and visual regression testing", matched: false },
    ],
  },
  {
    id: "tidepool-ui",
    title: "UI Engineer",
    company: "Tidepool",
    location: "Oakland, CA",
    source: "Lever",
    foundAt: daysAgo(1, 7, 3),
    score: 87,
    matched: ["React", "Tailwind CSS", "Figma"],
    gaps: ["Storybook"],
    reason: "Design-system role; your Brightwave component library fits. Storybook isn't on your resume.",
    applyVia: "form",
  },
  {
    id: "orbital-fe",
    title: "Frontend Engineer, Payments",
    company: "Orbital Pay",
    location: "San Francisco · Hybrid",
    salary: "$150k–$175k",
    source: "Greenhouse",
    foundAt: today(7, 3),
    score: 81,
    matched: ["TypeScript", "React", "GraphQL"],
    gaps: ["Payments domain"],
    reason: "Strong stack overlap; no payments experience listed.",
    applyVia: "email",
    recipient: "jobs@orbitalpay.example",
    about: "Orbital Pay's checkout team builds the payment flows merchants embed on their sites.",
    requirements: [
      { text: "Strong TypeScript and React", matched: true },
      { text: "GraphQL client experience", matched: true },
      { text: "Experience shipping payment or checkout flows", matched: false },
    ],
  },
  {
    id: "harbor-fs",
    title: "Full-stack Engineer",
    company: "Harbor Analytics",
    location: "Remote (US)",
    source: "Adzuna",
    foundAt: today(7, 4),
    score: 74,
    matched: ["React", "Node.js", "Postgres"],
    gaps: ["Python", "AWS"],
    reason: "Frontend half fits well; backend asks for Python you haven't listed.",
    applyVia: "form",
  },
  {
    id: "lumen-sse",
    title: "Senior Software Engineer",
    company: "Lumen Grid",
    location: "San Francisco, CA",
    source: "Lever",
    foundAt: daysAgo(1, 7, 4),
    score: 66,
    matched: ["TypeScript", "Jest"],
    gaps: ["Go", "Kubernetes"],
    reason: "Mostly backend Go services; limited overlap with your frontend work.",
    applyVia: "form",
  },
  {
    id: "quarry-fd",
    title: "Frontend Developer",
    company: "Quarry & Co",
    location: "Remote (US)",
    source: "Adzuna",
    foundAt: daysAgo(1, 7, 5),
    score: 58,
    matched: ["Accessibility"],
    gaps: ["Angular", "RxJS"],
    reason: "Angular stack. The posting links to LinkedIn, so you'd apply by hand.",
    applyVia: "manual",
    manualReason: "Posting is on LinkedIn — never automated",
    applyUrl: "https://www.linkedin.com/jobs/",
  },
  {
    id: "lumen-uip",
    title: "UI Platform Engineer",
    company: "Lumen Grid",
    location: "San Francisco, CA",
    source: "Greenhouse",
    foundAt: daysAgo(1, 7, 6),
    score: 77,
    matched: ["React", "TypeScript", "Accessibility"],
    gaps: ["Storybook"],
    reason: "Platform team for shared UI; strong fit, but the form uses a CAPTCHA.",
    applyVia: "manual",
    manualReason: "Form has a CAPTCHA — we don't solve them",
    applyUrl: "#",
  },
  {
    id: "arcwise-pe",
    title: "Product Engineer",
    company: "Arcwise",
    location: "Remote (US)",
    source: "Greenhouse",
    foundAt: today(7, 2),
    score: 84,
    matched: ["React", "TypeScript", "Postgres"],
    gaps: [],
    reason: "Product-minded frontend role; overlaps your Fieldnote ownership.",
    applyVia: "email",
    recipient: "hiring@arcwise.example",
  },
  {
    id: "kiteline-fe",
    title: "Frontend Engineer",
    company: "Kiteline",
    location: "Oakland, CA",
    source: "Greenhouse",
    foundAt: today(7, 2),
    score: 83,
    matched: ["React", "Next.js", "Jest"],
    gaps: [],
    reason: "Next.js app with heavy testing culture; matches Brightwave and Kestrel work.",
    applyVia: "form",
  },
  {
    id: "pinecrest-fe",
    title: "Frontend Engineer",
    company: "Pinecrest",
    location: "Remote (US)",
    source: "Lever",
    foundAt: today(7, 5),
    score: 79,
    matched: ["React", "TypeScript"],
    gaps: ["Vue"],
    reason: "React migration from Vue; you'd lead the React side.",
    applyVia: "email",
    recipient: "talent@pinecrest.example",
  },
];

const letterFor = (job: Job, flagged?: { text: string; note: string }): Pick<Application, "greeting" | "paragraphs" | "signoff"> => ({
  greeting: `Dear ${job.company} hiring team,`,
  paragraphs: [
    {
      id: "p1",
      sentences: [
        { id: "s1", text: `I'm applying for the ${job.title} role.`, cite: { kind: "posting" } },
        { id: "s2", text: "For the past three years at Fieldnote, I've led the frontend of a collaborative notes app used by teams of 5 to 500.", cite: { kind: "resume", ref: "R4" } },
        { id: "s3", text: "I rebuilt its editor in React and TypeScript, which cut load time by 38%.", cite: { kind: "resume", ref: "R5" } },
      ],
    },
    {
      id: "p2",
      sentences: [
        { id: "s4", text: "At Fieldnote I also ran our WCAG 2.1 AA audit and fixed every blocking issue across 40 screens.", cite: { kind: "resume", ref: "R6" } },
        { id: "s5", text: "Before that, at Brightwave, I built the shared React component library used by four product teams.", cite: { kind: "resume", ref: "R8" } },
        ...(flagged ? [{ id: "s6", text: flagged.text, cite: { kind: "none" as const, note: flagged.note } }] : []),
      ],
    },
    {
      id: "p3",
      sentences: [{ id: "s7", text: `I'd welcome the chance to bring that care to ${job.company}.`, cite: { kind: "posting" } }],
    },
  ],
  signoff: "Thank you for your time,\nMaya Chen",
});

const answersFor = (job: Job) => [
  { id: "a1", question: "Years of professional React experience", answer: "7 years", cite: { kind: "resume" as const, ref: "R4–R11" } },
  { id: "a2", question: "Are you authorized to work in the US?", answer: "Yes", cite: { kind: "profile" as const, label: "Profile" } },
  { id: "a3", question: "Desired salary", answer: "$165,000", cite: { kind: "profile" as const, label: "Prefs" } },
  { id: "a4", question: "Portfolio or GitHub", answer: "github.com/mayachen", cite: { kind: "resume" as const, ref: "R1" } },
  {
    id: "a5",
    question: `Why ${job.company}? (optional)`,
    answer: "I've spent three years making a collaborative editor fast and accessible, and your product is the same problem at a larger scale.",
    cite: { kind: "resume" as const, ref: "R4·R5·R6" },
  },
];

const job = (id: string) => jobs.find((j) => j.id === id)!;

const mk = (id: string, jobId: string, status: Application["status"], extra: Partial<Application> = {}, flagged?: { text: string; note: string }): Application => {
  const j = job(jobId);
  return {
    id,
    jobId,
    status,
    method: j.applyVia,
    draftedAt: today(7, 6),
    ...letterFor(j, flagged),
    answers: answersFor(j),
    ...extra,
  };
};

export const applications: Application[] = [
  mk("a-1042", "northwind-sfe", "drafted", {}, {
    text: "I have also led the migration of our services to Kubernetes, cutting deploy times in half.",
    note: "No resume line mentions Kubernetes or deploy times.",
  }),
  mk("a-1043", "orbital-fe", "drafted", {}, {
    text: "I've shipped checkout flows handling millions in payments.",
    note: "No resume line mentions payments or checkout.",
  }),
  mk("a-1044", "harbor-fs", "drafted"),
  mk("a-1045", "pinecrest-fe", "drafted"),
  mk("a-1046", "arcwise-pe", "approved", { approvedAt: today(9, 50) }),
  mk("a-1030", "tidepool-ui", "sent", { approvedAt: today(9, 12), sentAt: today(9, 20) }),
  mk("a-1031", "kiteline-fe", "sent", { approvedAt: today(8, 51), sentAt: today(8, 55) }),
  mk("a-1032", "lumen-sse", "rejected", { rejectReason: "Mostly Go" }),
  mk("a-1033", "quarry-fd", "manual"),
  mk("a-1034", "lumen-uip", "manual"),
];

export const activity: LogEntry[] = [
  {
    id: "l1",
    at: today(9, 20),
    appId: "a-1030",
    kind: "sent",
    method: "form",
    detail: "Form filler on your computer · Lever hosted form",
    approval: "Approved 9:12 AM · you clicked Submit at 9:20 AM",
    receipt: "Confirmation page captured",
  },
  {
    id: "l2",
    at: today(8, 55),
    appId: "a-1031",
    kind: "sent",
    method: "form",
    detail: "Form filler on your computer · Greenhouse hosted form",
    approval: "Approved 8:51 AM · you clicked Submit at 8:55 AM",
    receipt: "Confirmation page captured",
  },
  {
    id: "l3",
    at: daysAgo(1, 16, 18),
    appId: "a-1034",
    kind: "blocked",
    method: "form",
    detail: "Form filler stopped: CAPTCHA detected",
    approval: "Handed back to you · nothing submitted",
    receipt: "We never solve CAPTCHAs",
  },
];
