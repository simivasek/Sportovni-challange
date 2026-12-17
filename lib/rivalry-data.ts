export type RivalId = "alex" | "sam"

export type Competitor = {
  id: RivalId
  name: string
  handle: string
  tagline: string
  initials: string
}

export type Match = {
  sport: string
  date: string // "" when not yet played, otherwise "MM.DD.YYYY"
  winner: RivalId | "draw" | null // null = not played yet
  score: string // "" when not yet played
  venue: string // "Místo konání" — "" when not yet decided
  notes: string // "" when not yet played
  image?: string // optional photo path, e.g. "/images/discgolf.jpg"
}

// Parses the "MM.DD.YYYY" date format used in `matches` reliably across browsers.
// (Native `new Date("MM.DD.YYYY")` parsing is inconsistent between browsers.)
export function parseMatchDate(date: string): Date | null {
  if (!date) return null
  const parts = date.split(".").map((p) => Number.parseInt(p, 10))
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null
  const [month, day, year] = parts
  const d = new Date(year, month - 1, day)
  return Number.isNaN(d.getTime()) ? null : d
}

export const competitors: Record<RivalId, Competitor> = {
  alex: {
    id: "alex",
    name: "Jakub",
    handle: "@jakub",
    tagline: "",
    initials: "J",
  },
  sam: {
    id: "sam",
    name: "Vaclav",
    handle: "@vaclav",
    tagline: "",
    initials: "V",
  },
}

// Season not started yet — every sport is scheduled but unplayed.
// No dates, results, winners, venues, or notes have been decided.
export const matches: Match[] = [
  { sport: "Discgolf", date: "07.21.2026", winner: "sam", score: "0:1", venue: "Ladronka", notes: "", image: "/images/discgolf.jpg" },
  { sport: "Petanque", date: "08.10.2026", winner: "sam", score: "2:1", venue: "Ořechovka", notes: "Přijď se pobavit https://www.beseda-orechovka.cz/", image: "/images/petanque.jpg" },
  { sport: "Nohejbal", date: "09.03.2026", winner: "alex", score: "2:0", venue: "ATC Jeneč", notes: "Od 12:30", image: "/images/nohejbal.jpg" },
  { sport: "Bowling", date: "11.19.2026", winner: "sam", score: "2:1", venue: "Liberec", notes: "", image: "/images/bowling.jpg" },
  { sport: "Squash", date: "12.07.2026", winner: "alex", score: "3:0", venue: "Jeneč", notes: "" },
  { sport: "Minigolf", date: "10.14.2026", winner: null, score: "", venue: "Horní Bezděkov", notes: "Od 13:00 https://adventuregolf.cz" },
  { sport: "Karting", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Adventure golf", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Footgolf", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Stolní tenis", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Tenis", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Wakeboarding", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Lezení", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Beach", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Veslování", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Kulečník", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Judo", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Šachy", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Šipky", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Piškvorky", date: "", winner: null, score: "", venue: "", notes: "" },
  { sport: "Pádel", date: "", winner: null, score: "", venue: "", notes: "" },
]

export type MatchRow = Match & {
  index: number
  played: boolean
  cumulativeAlex: number
  cumulativeSam: number
  rankingLabel: string
  rankingLeader: RivalId | null
}

// Enriches each match (chronological) with the running score/ranking after it.
// Unplayed matches leave the ranking blank until a result is recorded.
export function getMatchRows(): MatchRow[] {
  let alex = 0
  let sam = 0
  const first = competitors.alex.name.split(" ")[0]
  const second = competitors.sam.name.split(" ")[0]
  return matches.map((m, i) => {
    const played = m.winner !== null
    if (m.winner === "alex") alex++
    else if (m.winner === "sam") sam++
    const leader: RivalId | null = alex === sam ? null : alex > sam ? "alex" : "sam"
    const hi = Math.max(alex, sam)
    const lo = Math.min(alex, sam)
    const rankingLabel = !played
      ? "—"
      : leader === null
        ? `Level ${alex}-${sam}`
        : `${leader === "alex" ? first : second} leads ${hi}-${lo}`
    return {
      ...m,
      index: i + 1,
      played,
      cumulativeAlex: alex,
      cumulativeSam: sam,
      rankingLabel,
      rankingLeader: played ? leader : null,
    }
  })
}

export function getStandings() {
  let alex = 0
  let sam = 0
  let draws = 0
  let played = 0
  for (const m of matches) {
    if (m.winner === null) continue
    played++
    if (m.winner === "alex") alex++
    else if (m.winner === "sam") sam++
    else draws++
  }
  const decided = alex + sam
  return {
    alex,
    sam,
    draws,
    played,
    total: matches.length,
    started: played > 0,
    alexPct: decided === 0 ? 50 : Math.round((alex / decided) * 100),
    samPct: decided === 0 ? 50 : Math.round((sam / decided) * 100),
    leader: alex === sam ? null : alex > sam ? ("alex" as const) : ("sam" as const),
  }
}
