import { Icon } from "./icons";

export function Logo({ size = 30, text = true }: { size?: number; text?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span aria-hidden className="inline-flex items-center justify-center bg-accent text-on-accent" style={{ width: size, height: size, borderRadius: size * 0.3 }}>
        <Icon name="send" size={size * 0.55} strokeWidth={2.1} />
      </span>
      {text && <span className="text-base font-semibold tracking-tight text-fg">ApplyPilot</span>}
    </span>
  );
}
