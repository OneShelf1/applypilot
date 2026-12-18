export type Source = "Adzuna" | "Greenhouse" | "Lever";
export type SendMethod = "email" | "form";
export type AppStatus = "drafted" | "approved" | "sent" | "rejected" | "manual";
export type AiProvider = "claude" | "local" | "off";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  source: Source;
  foundAt: string; // ISO
  score: number; // 0–100
  matched: string[];
  gaps: string[];
  reason: string;
  /** How an application could be submitted. "manual" = LinkedIn/Indeed/CAPTCHA: never automated. */
  applyVia: SendMethod | "manual";
  manualReason?: string;
  applyUrl?: string;
  recipient?: string;
  about?: string;
  requirements?: { text: string; matched: boolean }[];
}

/** Where a sentence in a draft came from. "none" means the fact-checker could not trace it. */
export type Citation =
  | { kind: "resume"; ref: string }
  | { kind: "posting" }
  | { kind: "profile"; label: string }
  | { kind: "none"; note: string };

export interface Sentence {
  id: string;
  text: string;
  cite: Citation;
}

export interface Paragraph {
  id: string;
  sentences: Sentence[];
}

export interface FormAnswer {
  id: string;
  question: string;
  answer: string;
  cite: Citation;
}

export interface Application {
  id: string;
  jobId: string;
  status: AppStatus;
  method: SendMethod | "manual";
  draftedAt: string;
  greeting: string;
  paragraphs: Paragraph[];
  signoff: string;
  answers: FormAnswer[];
  approvedAt?: string;
  sentAt?: string;
  rejectReason?: string;
}

export interface LogEntry {
  id: string;
  at: string;
  appId: string;
  kind: "sent" | "blocked" | "cap";
  method: SendMethod;
  detail: string;
  approval: string;
  receipt: string;
}

export interface Profile {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  link: string;
  skills: string[];
  experience: {
    id: string;
    title: string;
    company: string;
    location: string;
    dates: string;
    lines: { ref: string; text: string }[];
  }[];
  education: { degree: string; school: string; dates: string; ref?: string; note?: string }[];
}

export interface Preferences {
  roles: string[];
  locations: string[];
  remote: boolean;
  salaryMin: number;
  sources: Record<Source, boolean>;
  dailyCap: number;
  provider: AiProvider;
  searchTime: string;
}
