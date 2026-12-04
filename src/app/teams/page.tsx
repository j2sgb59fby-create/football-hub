import type { Metadata } from "next";
import { TeamsBrowser } from "@/components/TeamsBrowser";
import { Empty } from "@/components/ui";
import { getProvider } from "@/lib/data";
import { leagueByCode } from "@/lib/leagues";
import type { Team } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Teams" };

export default async function TeamsPage({ searchParams }: { searchParams: Promise<{ q?: string; liga?: string }> }) {
  const sp = await searchParams;
  let teams: Team[] = [];
  let error: string | null = null;
  try {
    teams = await getProvider().getTeams();
  } catch (e) {
    error = (e as Error).message;
  }
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-accent-soft">Vereinsprofile, Kader & Statistiken</p>
        <h1 className="text-2xl font-black tracking-tight text-white md:text-3xl">Teams</h1>
      </div>
      {error ? <Empty title="Teams konnten nicht geladen werden" text={error} /> : <TeamsBrowser teams={teams} initialQuery={sp.q ?? ""} initialLeague={leagueByCode(sp.liga ?? "")?.code ?? "alle"} />}
    </div>
  );
}
