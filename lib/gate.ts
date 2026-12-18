/**
 * The approval gate. These are the only rules that decide whether an application may leave.
 * Keep them pure, so the backend can mirror them and tests can prove them.
 *
 *  1. Human in the loop: a send needs an explicit confirmation from the user on THAT application.
 *  2. Honesty: a draft with any sentence the fact-checker could not trace cannot be approved.
 *  3. Daily cap: never more than `dailyCap` sends per day; extra approvals wait for tomorrow.
 *  4. Manual sources (LinkedIn, Indeed, CAPTCHA forms) are never sent automatically.
 */
import type { Application } from "./types";

export type GateResult =
  | { ok: true; outcome: "send" | "queue" }
  | { ok: false; reason: string };

export function unsupportedClaims(app: Application) {
  return app.paragraphs.flatMap((p) => p.sentences).filter((s) => s.cite.kind === "none");
}

export function checkSend(
  app: Application,
  opts: { userConfirmed: boolean; attested: boolean; sentToday: number; dailyCap: number },
): GateResult {
  if (app.status !== "drafted" && app.status !== "approved") {
    return { ok: false, reason: `This application is ${app.status}; it can't be sent.` };
  }
  if (app.method === "manual") {
    return { ok: false, reason: "This source is never automated. Apply by hand." };
  }
  if (!opts.userConfirmed) {
    return { ok: false, reason: "Nothing is sent without your confirmation." };
  }
  if (!opts.attested) {
    return { ok: false, reason: "Confirm that everything in the application is true." };
  }
  const flags = unsupportedClaims(app);
  if (flags.length > 0) {
    return { ok: false, reason: `Resolve ${flags.length} unsupported claim${flags.length > 1 ? "s" : ""} first.` };
  }
  if (opts.sentToday >= opts.dailyCap) {
    return { ok: true, outcome: "queue" };
  }
  return { ok: true, outcome: "send" };
}

export function isToday(iso?: string) {
  if (!iso) return false;
  const d = new Date(iso);
  const n = new Date();
  return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth() && d.getDate() === n.getDate();
}
