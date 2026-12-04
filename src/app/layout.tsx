import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { BottomNav, Sidebar, TopBar } from "@/components/Nav";
import { isDemo } from "@/lib/data";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FOOTBALL HUB – Live-Ergebnisse, TV & Tabellen", template: "%s · FOOTBALL HUB" },
  description: "Spiele, Live-Spielstände, TV-Übertragungen, Tabellen und Statistiken aus Bundesliga, Premier League, La Liga, Serie A und Ligue 1.",
  applicationName: "FOOTBALL HUB",
  appleWebApp: { capable: true, title: "Football Hub", statusBarStyle: "black-translucent" },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#060a13",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const demo = isDemo();
  return (
    <html lang="de">
      <body className="min-h-dvh font-sans antialiased">
        <div className="flex">
          <Sidebar demo={demo} />
          <div className="min-w-0 flex-1">
            <TopBar demo={demo} />
            {demo && (
              <div className="border-b border-amber-500/20 bg-amber-500/[0.07]">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2 text-xs text-amber-200/90 md:px-6">
                  <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-bold uppercase tracking-wide text-amber-300">Demo-Modus</span>
                  Alle Vereine, Spieler, Ergebnisse, Aufstellungen und TV-Zuordnungen sind fiktiv. Es ist noch keine echte Fußball-API verbunden.
                  <Link href="/datenquelle" className="font-semibold text-amber-300 underline underline-offset-2">API verbinden →</Link>
                </div>
              </div>
            )}
            <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-6 lg:pb-12">{children}</main>
          </div>
        </div>
        <BottomNav />
      </body>
    </html>
  );
}
