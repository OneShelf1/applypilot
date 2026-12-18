"use client";

import { useEffect, useState } from "react";
import { Icon } from "./icons";

/** Runs before paint (see app/layout.tsx) so the page never flashes the wrong theme. */
export const themeScript = `try{var t=localStorage.getItem('ap-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}`;

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const flip = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("ap-theme", next ? "dark" : "light");
    setDark(next);
  };
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-10 items-center justify-center rounded-[9px] border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-fg"
    >
      <Icon name={dark ? "sun" : "moon"} />
    </button>
  );
}
