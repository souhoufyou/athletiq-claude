"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatLongDate } from "@/lib/date";
import { useCoachStorage } from "@/lib/storage";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bonjour";
  if (hour >= 12 && hour < 18) return "Bon après-midi";
  return "Bonsoir";
}

const pageTitles: Record<string, string> = {
  "/": "",
  "/programme": "Programme",
  "/seance": "Séance",
  "/performances": "Performances",
  "/historique": "Historique",
  "/parametres": "Paramètres",
  "/progression": "Progression"
};

export function AppHeader() {
  const pathname = usePathname();
  const { settings, isReady } = useCoachStorage();
  const pageTitle = pageTitles[pathname] ?? "";
  const athleteName = isReady ? settings.athleteName : undefined;
  const isHome = pathname === "/";

  return (
    <header className="mb-5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff7a18] to-[#ff4d00] text-sm font-black text-white shadow-[0_4px_14px_rgba(255,90,0,0.45)]"
        >
          A
        </span>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-white/35">AthletIQ</p>
          {pageTitle ? (
            <p className="text-[15px] font-black leading-tight text-white">{pageTitle}</p>
          ) : (
            <p className="text-[15px] font-black leading-tight text-white">
              {athleteName ? `${getGreeting()}, ${athleteName}` : "Dashboard"}
            </p>
          )}
          {isHome ? (
            <p className="text-[11px] font-semibold capitalize text-white/40 leading-none mt-0.5">{formatLongDate()}</p>
          ) : null}
        </div>
      </div>

      <Link
        aria-label="Paramètres"
        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-white/60 transition hover:bg-white/12 hover:text-white"
        href="/parametres"
      >
        <svg className="size-4" fill="none" viewBox="0 0 24 24">
          <path
            d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M12 3v2M12 19v2M4.2 6.2l1.4 1.4M18.4 16.4l1.4 1.4M3 12h2M19 12h2M4.2 17.8l1.4-1.4M18.4 7.6l1.4-1.4"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
      </Link>
    </header>
  );
}
