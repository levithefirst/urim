"use client";
import { useEffect, useState } from "react";

type Choice = "system" | "light" | "dark";
const next: Record<Choice, Choice> = { system: "light", light: "dark", dark: "system" };
const text: Record<Choice, string> = { system: "Auto", light: "Light", dark: "Dark" };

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
    <button onClick={cycle} className="min-h-11 rounded-full bg-surface px-4 text-sm font-medium text-text-2 hover:text-text" aria-label={`${text[choice]} theme`}>
      {text[choice]}
    </button>
  );
}
