"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

export type ThemeMode = "dark" | "light" | "system";

const STORAGE_KEY = "jay-portfolio-theme";
const listeners = new Set<() => void>();

function readStoredMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // ignore storage errors
  }
  return "dark";
}

function subscribeTheme(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function emitThemeChange() {
  listeners.forEach((fn) => fn());
}

function resolveTheme(mode: ThemeMode): "dark" | "light" {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return mode;
}

function applyTheme(mode: ThemeMode) {
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.classList.remove("dark", "light");
  root.classList.add(resolved);
  root.dataset.themeMode = mode;
  root.style.colorScheme = resolved;
}

const OPTIONS: { mode: ThemeMode; label: string; Icon: typeof Moon }[] = [
  { mode: "light", label: "Light theme", Icon: Sun },
  { mode: "dark", label: "Dark theme", Icon: Moon },
  { mode: "system", label: "Follow browser theme", Icon: Monitor },
];

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const mode = useSyncExternalStore<ThemeMode>(subscribeTheme, readStoredMode, () => "dark");

  useEffect(() => {
    applyTheme(mode);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (readStoredMode() === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  function select(next: ThemeMode) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    applyTheme(next);
    emitThemeChange();
  }

  return (
    <div
      role="group"
      aria-label="Theme selector"
      className={`theme-toggle inline-flex items-center rounded-lg border border-slate-800 bg-slate-900/70 p-0.5 ${
        compact ? "gap-0.5" : "gap-1"
      }`}
    >
      {OPTIONS.map(({ mode: m, label, Icon }) => {
        const active = mode === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => select(m)}
            title={label}
            aria-label={label}
            aria-pressed={active}
            className={`inline-flex items-center justify-center rounded-md p-1.5 transition ${
              active
                ? "bg-slate-800 text-emerald-400 shadow-sm"
                : "text-slate-500 hover:text-slate-200"
            }`}
          >
            <Icon size={14} />
          </button>
        );
      })}
    </div>
  );
}
