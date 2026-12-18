"use client";

import { useStore } from "@/lib/store";
import { Icon, type IconName } from "./icons";

const toneIcon: Record<string, [IconName, string]> = {
  ok: ["check", "text-ok"],
  info: ["info", "text-accent-text"],
  warn: ["alert", "text-warn"],
  bad: ["alert", "text-bad"],
};

export function Toaster() {
  const { toasts, dismissToast } = useStore();
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed bottom-6 right-6 z-[60] flex w-[min(380px,calc(100vw-48px))] flex-col gap-2.5">
      {toasts.map((t) => {
        const [ic, col] = toneIcon[t.tone ?? "ok"];
        return (
          <div key={t.id} className="animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3.5 shadow-card">
            <span className={`mt-px ${col}`}>
              <Icon name={ic} strokeWidth={2.1} />
            </span>
            <div className="min-w-0 flex-1 text-sm leading-5">
              <strong className="block font-semibold">{t.title}</strong>
              {t.body && <span className="text-muted">{t.body}</span>}
            </div>
            <button type="button" onClick={() => dismissToast(t.id)} aria-label="Dismiss notification" className="rounded p-0.5 text-muted hover:text-fg">
              <Icon name="x" size={16} strokeWidth={2} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
