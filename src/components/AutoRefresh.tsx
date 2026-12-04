"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/** Lädt Serverdaten regelmäßig neu (Live-Spielstände), solange der Tab sichtbar ist. */
export function AutoRefresh({ seconds = 30, label = true }: { seconds?: number; label?: boolean }) {
  const router = useRouter();
  const [last, setLast] = useState<Date | null>(null);
  useEffect(() => {
    setLast(new Date());
    const id = setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setLast(new Date());
      }
    }, seconds * 1000);
    const onVis = () => {
      if (document.visibilityState === "visible") {
        router.refresh();
        setLast(new Date());
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [router, seconds]);
  if (!label || !last) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500" suppressHydrationWarning>
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Aktualisiert {last.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
    </span>
  );
}
