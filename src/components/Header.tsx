'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, FlaskConical, MapPin } from 'lucide-react';

// Header navigasi utama di bagian atas (link ke Peta Rute dan Lab Algoritma)
export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-900 sm:text-lg">
              MultiRoute
            </h1>
            <p className="text-xs text-slate-600">
              Smart Multi-Destination Navigation • Jawa Timur (OSM + OSRM)
            </p>
          </div>
        </div>

        <nav aria-label="Navigasi utama" className="flex items-center gap-2">
          <Link
            href="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === '/'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Peta Navigasi</span>
          </Link>
          <Link
            href="/lab"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === '/lab'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            <span>Lab Algoritma EAS</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
