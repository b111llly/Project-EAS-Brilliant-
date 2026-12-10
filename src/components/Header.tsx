'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  FlaskConical,
  MapPin,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';

type ThemeMode = 'light' | 'dark' | 'system';

const NAV_ITEMS = [
  { href: '/', label: 'Peta Navigasi', shortLabel: 'Peta', icon: MapPin },
  {
    href: '/optimize',
    label: 'Optimasi',
    shortLabel: 'Optimasi',
    icon: SlidersHorizontal,
  },
  {
    href: '/lab',
    label: 'Lab Algoritma',
    shortLabel: 'Lab',
    icon: FlaskConical,
  },
] as const;

function applyTheme(mode: ThemeMode) {
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldBeDark = mode === 'dark' || (mode === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', shouldBeDark);
}

export function Header() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'system';
    try {
      const saved = localStorage.getItem('theme') as ThemeMode | null;
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        return saved;
      }
    } catch {
      // Ignore localStorage errors
    }
    return 'system';
  });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function cycleTheme() {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(next);
    applyTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Ignore localStorage errors
    }
  }

  const themeLabel =
    theme === 'light'
      ? 'Tema: Terang (klik untuk Gelap)'
      : theme === 'dark'
        ? 'Tema: Gelap (klik untuk Sistem)'
        : 'Tema: Sistem (klik untuk Terang)';

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-3 px-3 sm:px-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-50 sm:text-base">
              MultiRoute
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 dark:text-zinc-400 md:block">
              Jawa Timur • OSM + OSRM
            </span>
          </div>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-1.5">
          {NAV_ITEMS.map(({ href, label, shortLabel, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 sm:px-3 sm:text-sm ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">{label}</span>
                <span className="sm:hidden">{shortLabel}</span>
              </Link>
            );
          })}

          <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-zinc-800" aria-hidden="true" />

          <button
            type="button"
            onClick={cycleTheme}
            aria-label={themeLabel}
            title={themeLabel}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-blue-400" aria-hidden="true" />
            ) : theme === 'light' ? (
              <Sun className="h-4 w-4 text-amber-500" aria-hidden="true" />
            ) : (
              <Monitor className="h-4 w-4 text-slate-500 dark:text-zinc-400" aria-hidden="true" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
