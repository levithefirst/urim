"use client";
import { useEffect, useState } from "react";

type Choice = "system" | "light" | "dark";
const next: Record<Choice, Choice> = { system: "light", light: "dark", dark: "system" };
const label: Record<Choice, string> = { system: "Theme: system", light: "Theme: light", dark: "Theme: dark" };

export function ThemeSwitch() {
  const [choice, setChoice] = useState<Choice>("system");
  useEffect(() => {
    const t = document.documentElement.dataset.theme;
    setChoice(t === "light" || t === "dark" ? t : "system");
  }, []);
  function cycle() {
    const c = next[choice];
    setChoice(c);
    try {
      if (c === "system") localStorage.removeItem("urim:theme");
      else localStorage.setItem("urim:theme", c);
    } catch {}
    if (c === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = c;
  }
  return (
    <button onClick={cycle} className="min-h-11 rounded-xl border border-border-subtle px-3 text-sm text-text-2 hover:bg-surface-2" aria-label={label[choice]}>
      {choice === "system" ? "Auto" : choice === "light" ? "Light" : "Dark"}
    </button>
  );
}
