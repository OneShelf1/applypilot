# ApplyPilot — frontend

ApplyPilot finds jobs that fit your resume, drafts cover letters where every sentence cites your real experience, and **waits for your click before anything is sent**.

This repo is the Next.js + Tailwind frontend. It runs on its own with sample data (`lib/data.ts`); every person, company and address in it is made up.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # approval-gate rules
npm run build
```

## Screens

| Route | What it does |
| --- | --- |
| `/` | Landing + sign in |
| `/onboarding` | Resume PDF drag-and-drop, editable parsed profile (skills chips, experience timeline, education) |
| `/preferences` | Roles, locations, remote, salary, sources, daily cap slider, AI provider (Claude / Local / Off) |
| `/dashboard` | Today's stats, next 7 AM search, recent activity |
| `/jobs` | Fit score rings, matched (green) and gap (amber) skills, reason, filters, "Draft application" |
| `/drafts/[id]` | **Draft review**: posting on the left, cited cover letter on the right, flagged sentences in red, confirm dialog |
| `/queue` | Drafted / Approved / Sent / Rejected / Needs manual (kanban on desktop, tabs on mobile) |
| `/activity` | Timeline of every send with method, time and screenshot |
| `/settings` | SMTP, masked API keys, your data, "Delete all my data" with typed confirmation |

## The rules, in code

`lib/gate.ts` is the only place that decides whether an application may leave, and `tests/gate.test.ts` proves it:

- Nothing sends without the user's confirmation on that exact application, plus an "everything here is true" checkbox.
- Any sentence the fact-checker couldn't trace to the resume blocks approval.
- The daily cap (default 10) queues extra approvals for tomorrow instead of sending.
- LinkedIn, Indeed and CAPTCHA-blocked forms are never automated; they get an "Apply by hand" link.

The backend must enforce the same rules; this client copy is for the UI.

## Design

- Tokens live in `app/globals.css` as CSS variables, mapped to Tailwind colours (`bg-surface`, `text-muted`, `text-ok`, …). Dark mode is the `.dark` class on `<html>`.
- One accent (indigo). Status colours carry meaning: green = matched / sent, amber = gap / needs manual, red = unsupported claim, blue = approved.
- Shared UI: `components/ui.tsx` (buttons, badges, citation tags, score ring, fields, empty states, skeletons), `components/shell.tsx` (sidebar, top bar with daily cap meter).

## Next steps

- Replace `lib/store.tsx` actions with calls to the FastAPI backend.
- Add login before sharing the URL.

## Deploy

Import this repo in Vercel (framework: Next.js, no settings needed). Every push to `main` redeploys.
