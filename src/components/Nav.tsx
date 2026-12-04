"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LEAGUES } from "@/lib/leagues";
import { IconHome, IconSearch, IconSettings, IconShield, IconTrophy, IconTv, IconUser } from "./icons";

const NAV = [
  { href: "/", label: "Spiele", icon: IconHome },
  { href: "/tv", label: "TV", icon: IconTv },
  { href: "/ligen", label: "Ligen", icon: IconTrophy },
  { href: "/teams", label: "Teams", icon: IconShield },
  { href: "/spieler", label: "Spieler", icon: IconUser },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/" || pathname.startsWith("/spiel/");
  return pathname === href || pathname.startsWith(href + "/");
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="FOOTBALL HUB – Startseite">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue-800 shadow-lg shadow-blue-900/40">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="white" strokeWidth="1.7">
          <circle cx="12" cy="12" r="9" />
          <path d="m12 7 4 3-1.5 4.5h-5L8 10z" fill="white" />
        </svg>
      </span>
      <span className="hidden text-[17px] font-black tracking-tight text-white sm:inline">
        FOOTBALL<span className="text-accent-soft"> HUB</span>
      </span>
    </Link>
  );
}

export function Sidebar({ demo }: { demo: boolean }) {
  const pathname = usePathname();
  return (
    <aside className="safe-top sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface/80 backdrop-blur-xl lg:flex">
      <div className="px-5 pb-4 pt-6">
        <Logo />
      </div>
      <nav className="flex flex-col gap-1 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold transition ${
                active ? "bg-accent/15 text-white ring-1 ring-accent/40" : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon className={active ? "text-accent-soft" : ""} />
              {label === "Spiele" ? "Spiele heute" : label === "TV" ? "TV-Übersicht" : label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 px-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">Ligen</div>
      <nav className="mt-2 flex flex-col gap-0.5 px-3">
        {LEAGUES.map((l) => {
          const href = `/ligen/${l.slug}`;
          const active = pathname.startsWith(href);
          return (
            <Link key={l.code} href={href} className={`flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${active ? "bg-white/5 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
              {l.name}
              <span className="ml-auto text-base">{l.flag}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-3">
        <Link href="/datenquelle" className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${pathname === "/datenquelle" ? "bg-white/5 text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
          <IconSettings />
          Datenquelle
          <span className={`ml-auto rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${demo ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{demo ? "Demo" : "Live-API"}</span>
        </Link>
      </div>
    </aside>
  );
}

export function TopBar({ demo }: { demo: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  useEffect(() => {
    if (pathname !== "/suche") setQ("");
  }, [pathname]);
  return (
    <header className="safe-top sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:px-6">
        <div className="lg:hidden">
          <Logo />
        </div>
        <form
          className="ml-auto flex w-full max-w-md items-center gap-2 rounded-xl border border-line bg-surface-2 px-3 focus-within:border-accent"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(`/suche?q=${encodeURIComponent(q.trim())}`);
          }}
          role="search"
        >
          <IconSearch className="shrink-0 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Teams oder Spieler suchen…"
            className="h-10 w-full bg-transparent text-[16px] text-white placeholder:text-slate-500 focus:outline-none md:text-sm"
            aria-label="Suche nach Teams oder Spielern"
            enterKeyHint="search"
          />
        </form>
        <Link href="/datenquelle" className="lg:hidden" aria-label="Datenquelle">
          <span className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase ${demo ? "bg-amber-500/15 text-amber-300" : "bg-emerald-500/15 text-emerald-300"}`}>{demo ? "Demo" : "Live"}</span>
        </Link>
      </div>
    </header>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 backdrop-blur-xl lg:hidden" aria-label="Hauptnavigation">
      <div className="mx-auto grid max-w-2xl grid-cols-5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link key={href} href={href} className={`flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active ? "text-accent-soft" : "text-slate-400"}`}>
              <Icon width={22} height={22} />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
