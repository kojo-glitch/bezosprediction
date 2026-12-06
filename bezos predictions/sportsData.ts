import { TeamInfo } from "@/types/prediction";

interface SportsContextResult {
  summaryText: string;
  sources: string[];
  teamAInfo: TeamInfo;
  teamBInfo: TeamInfo;
}

// Fetches team metadata & logos via TheSportsDB free public endpoint + Football-Data.org if configured
export async function fetchSportsContext(
  teamAName: string,
  teamBName: string,
  sport: string
): Promise<SportsContextResult> {
  const sources: string[] = [
    "Google Search Live Grounding",
    "Anthropic Web Search Engine",
  ];

  const [teamAData, teamBData] = await Promise.all([
    lookupTeamMetadata(teamAName, sport),
    lookupTeamMetadata(teamBName, sport),
  ]);

  if (teamAData.found || teamBData.found) {
    sources.unshift("TheSportsDB Live Registry");
  }

  let footballDataSnippet = "";
  const isFootball =
    sport.toLowerCase().includes("football") ||
    sport.toLowerCase().includes("soccer") ||
    sport.toLowerCase().includes("premier") ||
    sport.toLowerCase().includes("champions") ||
    sport.toLowerCase().includes("liga") ||
    sport.toLowerCase().includes("serie a") ||
    sport.toLowerCase().includes("bundesliga");

  if (isFootball && process.env.FOOTBALL_DATA_API_KEY) {
    const fdStats = await fetchFootballDataOrgStats(teamAName, teamBName);
    if (fdStats) {
      footballDataSnippet = fdStats;
      sources.unshift("Football-Data.org Official API");
    }
  }

  const summaryText = `
Matchup: ${teamAData.info.name} vs ${teamBData.info.name}
Sport/Competition: ${sport}
Team A Registry Info: ${teamAData.details}
Team B Registry Info: ${teamBData.details}
${footballDataSnippet ? `Structured API Data:\n${footballDataSnippet}` : ""}
`.trim();

  return {
    summaryText,
    sources,
    teamAInfo: teamAData.info,
    teamBInfo: teamBData.info,
  };
}

async function lookupTeamMetadata(
  query: string,
  sport: string
): Promise<{ info: TeamInfo; details: string; found: boolean }> {
  try {
    const res = await fetch(
      `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(
        query
      )}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) throw new Error("SportsDB lookup failed");
    const data = await res.json();

    if (data?.teams && Array.isArray(data.teams) && data.teams.length > 0) {
      // Prefer matching sport if multiple results exist
      const sportLower = sport.toLowerCase();
      const matched =
        data.teams.find((t: Record<string, string>) => {
          const tSport = (t.strSport || "").toLowerCase();
          if (sportLower.includes("football") || sportLower.includes("soccer")) {
            return tSport === "soccer";
          }
          if (sportLower.includes("nba") || sportLower.includes("basketball")) {
            return tSport === "basketball";
          }
          if (sportLower.includes("nfl") || sportLower.includes("american")) {
            return tSport === "american football";
          }
          return true;
        }) || data.teams[0];

      return {
        found: true,
        info: {
          name: matched.strTeam || query,
          logo: matched.strBadge || matched.strTeamBadge || undefined,
          league: matched.strLeague || undefined,
        },
        details: `${matched.strTeam} (${matched.strSport}, League: ${
          matched.strLeague || "N/A"
        }, Stadium: ${matched.strStadium || "N/A"}, Country: ${
          matched.strCountry || "N/A"
        })`,
      };
    }
  } catch {
    // Graceful fallback if external sports API times out
  }

  return {
    found: false,
    info: { name: query },
    details: `${query} (Verify current roster, form, standings, and injuries via live web search)`,
  };
}

async function fetchFootballDataOrgStats(
  teamA: string,
  teamB: string
): Promise<string | null> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) return null;

  try {
    // Check upcoming/recent matches across major competitions to see if H2H or recent form exists
    const res = await fetch("https://api.football-data.org/v4/matches", {
      headers: { "X-Auth-Token": apiKey },
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const matches = data?.matches || [];

    const relevant = matches.filter((m: Record<string, any>) => {
      const home = (m.homeTeam?.name || "").toLowerCase();
      const away = (m.awayTeam?.name || "").toLowerCase();
      const a = teamA.toLowerCase();
      const b = teamB.toLowerCase();
      return (
        home.includes(a) ||
        away.includes(a) ||
        home.includes(b) ||
        away.includes(b)
      );
    });

    if (relevant.length === 0) return null;

    return relevant
      .slice(0, 5)
      .map(
        (m: Record<string, any>) =>
          `${m.competition?.name}: ${m.homeTeam?.name} vs ${m.awayTeam?.name} (${m.status}, Score: ${
            m.score?.fullTime?.home ?? "-"
          }-${m.score?.fullTime?.away ?? "-"})`
      )
      .join("\n");
  } catch {
    return null;
  }
}