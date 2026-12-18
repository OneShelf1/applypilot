// Run with: npm test  (Node's built-in test runner, no extra dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkSend } from "../lib/gate.ts";
import type { Application } from "../lib/types.ts";

const app = (over: Partial<Application> = {}): Application => ({
  id: "a1",
  jobId: "j1",
  status: "drafted",
  method: "email",
  draftedAt: new Date().toISOString(),
  greeting: "Hi,",
  paragraphs: [{ id: "p", sentences: [{ id: "s", text: "I built X.", cite: { kind: "resume", ref: "R4" } }] }],
  signoff: "Thanks",
  answers: [],
  ...over,
});
const ok = { userConfirmed: true, attested: true, sentToday: 0, dailyCap: 10 };

test("nothing sends without the user's confirmation", () => {
  assert.equal(checkSend(app(), { ...ok, userConfirmed: false }).ok, false);
});

test("the user must attest the application is true", () => {
  assert.equal(checkSend(app(), { ...ok, attested: false }).ok, false);
});

test("a planted unsupported claim blocks the send", () => {
  const flagged = app({ paragraphs: [{ id: "p", sentences: [{ id: "s", text: "I know Kubernetes.", cite: { kind: "none", note: "not on resume" } }] }] });
  assert.equal(checkSend(flagged, ok).ok, false);
});

test("LinkedIn / CAPTCHA (manual) applications are never sent automatically", () => {
  assert.equal(checkSend(app({ method: "manual", status: "manual" }), ok).ok, false);
});

test("rejected or already-sent applications can't be sent", () => {
  assert.equal(checkSend(app({ status: "rejected" }), ok).ok, false);
  assert.equal(checkSend(app({ status: "sent" }), ok).ok, false);
});

test("the daily cap queues instead of sending", () => {
  assert.deepEqual(checkSend(app(), { ...ok, sentToday: 10 }), { ok: true, outcome: "queue" });
  assert.deepEqual(checkSend(app(), { ...ok, sentToday: 9 }), { ok: true, outcome: "send" });
});
