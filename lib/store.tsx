"use client";

/**
 * Client-side app state for the frontend prototype. Swap the reducers' bodies for API calls
 * when the FastAPI backend is ready; keep `checkSend` as the client mirror of the server gate.
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import * as seed from "./data";
import { checkSend, isToday } from "./gate";
import type { Application, Job, LogEntry, Preferences, Profile } from "./types";

export interface Toast {
  id: number;
  title: string;
  body?: string;
  tone?: "ok" | "info" | "warn" | "bad";
}

interface Store {
  profile: Profile;
  setProfile: (p: Profile) => void;
  prefs: Preferences;
  setPrefs: (p: Preferences) => void;
  jobs: Job[];
  apps: Application[];
  log: LogEntry[];
  sentToday: number;
  jobById: (id: string) => Job | undefined;
  appById: (id: string) => Application | undefined;
  appForJob: (jobId: string) => Application | undefined;
  draftFor: (jobId: string) => void;
  removeSentence: (appId: string, sentenceId: string) => void;
  editSentence: (appId: string, sentenceId: string, text: string) => void;
  approveAndSend: (appId: string, confirm: { userConfirmed: boolean; attested: boolean }) => boolean;
  cancelApproval: (appId: string) => void;
  reject: (appId: string, reason?: string) => void;
  restore: (appId: string) => void;
  markAppliedByHand: (appId: string) => void;
  deleteEverything: () => void;
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: number) => void;
}

const Ctx = createContext<Store | null>(null);

const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export function StoreProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState(seed.profile);
  const [prefs, setPrefs] = useState(seed.preferences);
  const [jobs, setJobs] = useState(seed.jobs);
  const [apps, setApps] = useState(seed.applications);
  const [log, setLog] = useState(seed.activity);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextToast = useRef(1);

  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = nextToast.current++;
    setToasts((xs) => [...xs, { ...t, id }]);
    setTimeout(() => setToasts((xs) => xs.filter((x) => x.id !== id)), 4500);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((xs) => xs.filter((x) => x.id !== id)), []);

  const sentToday = apps.filter((a) => a.status === "sent" && isToday(a.sentAt)).length;

  const patch = useCallback((id: string, f: (a: Application) => Application) => setApps((xs) => xs.map((a) => (a.id === id ? f(a) : a))), []);

  const store = useMemo<Store>(() => {
    const jobById = (id: string) => jobs.find((j) => j.id === id);
    const appById = (id: string) => apps.find((a) => a.id === id);
    const appForJob = (jobId: string) => apps.find((a) => a.jobId === jobId);

    return {
      profile,
      setProfile,
      prefs,
      setPrefs,
      jobs,
      apps,
      log,
      sentToday,
      jobById,
      appById,
      appForJob,
      draftFor(jobId) {
        const job = jobById(jobId);
        if (!job || appForJob(jobId)) return;
        const id = `a-${Math.floor(2000 + Math.random() * 7000)}`;
        const tmpl = seed.applications.find((a) => !a.paragraphs.some((p) => p.sentences.some((s) => s.cite.kind === "none")))!;
        setApps((xs) => [
          {
            ...tmpl,
            id,
            jobId,
            status: job.applyVia === "manual" ? "manual" : "drafted",
            method: job.applyVia,
            draftedAt: new Date().toISOString(),
            greeting: `Dear ${job.company} hiring team,`,
            approvedAt: undefined,
            sentAt: undefined,
          },
          ...xs,
        ]);
        toast({ title: "Draft ready for review", body: `${job.title} at ${job.company}. Nothing is sent until you approve it.`, tone: "info" });
      },
      removeSentence(appId, sentenceId) {
        patch(appId, (a) => ({ ...a, paragraphs: a.paragraphs.map((p) => ({ ...p, sentences: p.sentences.filter((s) => s.id !== sentenceId) })) }));
        toast({ title: "Sentence removed", body: "The fact-check runs again on the rest of the letter.", tone: "ok" });
      },
      editSentence(appId, sentenceId, text) {
        patch(appId, (a) => ({
          ...a,
          paragraphs: a.paragraphs.map((p) => ({ ...p, sentences: p.sentences.map((s) => (s.id === sentenceId ? { ...s, text } : s)) })),
        }));
      },
      approveAndSend(appId, confirm) {
        const app = appById(appId);
        if (!app) return false;
        const gate = checkSend(app, { ...confirm, sentToday, dailyCap: prefs.dailyCap });
        if (!gate.ok) {
          toast({ title: "Not sent", body: gate.reason, tone: "bad" });
          return false;
        }
        const job = jobById(app.jobId)!;
        const now = new Date().toISOString();
        if (gate.outcome === "queue") {
          patch(appId, (a) => ({ ...a, status: "approved", approvedAt: now }));
          toast({ title: "Approved. Waiting for tomorrow", body: `Today's cap of ${prefs.dailyCap} is reached, so this sends first tomorrow.`, tone: "warn" });
          return true;
        }
        patch(appId, (a) => ({ ...a, status: "sent", approvedAt: now, sentAt: now }));
        setLog((xs) => [
          {
            id: `l-${appId}`,
            at: now,
            appId,
            kind: "sent",
            method: app.method === "form" ? "form" : "email",
            detail:
              app.method === "form"
                ? `Form filler on your computer · ${job.source} hosted form`
                : `Email from ${profile.email} to ${job.recipient ?? "the employer"}`,
            approval: `Approved by you at ${timeLabel(now)} · fact-check passed`,
            receipt: app.method === "form" ? "Confirmation page captured" : `Message ID <${appId}@example.com>`,
          },
          ...xs,
        ]);
        toast({ title: `Application sent to ${job.company}`, body: `${sentToday + 1} of ${prefs.dailyCap} today · logged with a screenshot.`, tone: "ok" });
        return true;
      },
      cancelApproval(appId) {
        patch(appId, (a) => ({ ...a, status: "drafted", approvedAt: undefined }));
        toast({ title: "Send cancelled", body: "Moved back to Drafted. Nothing was sent.", tone: "info" });
      },
      reject(appId, reason) {
        patch(appId, (a) => ({ ...a, status: "rejected", rejectReason: reason }));
        toast({ title: "Draft rejected", body: "Nothing was sent. You'll find it under Rejected.", tone: "info" });
      },
      restore(appId) {
        patch(appId, (a) => ({ ...a, status: "drafted", rejectReason: undefined }));
        toast({ title: "Restored to Drafted", tone: "info" });
      },
      markAppliedByHand(appId) {
        patch(appId, (a) => ({ ...a, status: "sent", sentAt: new Date().toISOString() }));
        toast({ title: "Marked as applied", body: "Recorded as applied by hand. Not counted against your cap.", tone: "ok" });
      },
      deleteEverything() {
        setApps([]);
        setJobs([]);
        setLog([]);
        setProfile({ ...seed.profile, name: "", email: "", phone: "", link: "", skills: [], experience: [], education: [] });
        toast({ title: "All your data was deleted", body: "Resume, profile, jobs, drafts, logs and keys are gone.", tone: "ok" });
      },
      toasts,
      toast,
      dismissToast,
    };
  }, [profile, prefs, jobs, apps, log, sentToday, toasts, toast, dismissToast, patch]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}
