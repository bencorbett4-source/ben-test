const API_KEY = process.env.API_FOOTBALL_KEY
const BASE_URL = 'https://v3.football.api-sports.io'
const PL_LEAGUE_ID = 39
const SEASON = 2024

interface ApiFixture {
  fixture: {
    id: number
    date: string
    status: { short: string }
  }
  league: {
    round: string
  }
  teams: {
    home: { id: number; name: string; logo: string }
    away: { id: number; name: string; logo: string }
  }
  goals: {
    home: number | null
    away: number | null
  }
}

function extractGameweek(round: string): number {
  const match = round.match(/(\d+)/)
  return match ? parseInt(match[1]) : 0
}

export async function fetchFixturesByGameweek(gameweek: number) {
  if (!API_KEY) throw new Error('API_FOOTBALL_KEY not configured')

  const res = await fetch(
    `${BASE_URL}/fixtures?league=${PL_LEAGUE_ID}&season=${SEASON}&round=Regular Season - ${gameweek}`,
    {
      headers: {
        'x-apisports-key': API_KEY,
        'x-rapidapi-key': API_KEY,
      },
      next: { revalidate: 300 }, // cache 5 mins
    }
  )

  if (!res.ok) throw new Error(`API-Football error: ${res.status}`)
  const data = await res.json()

  return (data.response as ApiFixture[]).map(f => ({
    api_fixture_id: f.fixture.id,
    gameweek,
    season: String(SEASON),
    home_team_name: f.teams.home.name,
    away_team_name: f.teams.away.name,
    home_team_logo: f.teams.home.logo,
    away_team_logo: f.teams.away.logo,
    home_score: f.goals.home,
    away_score: f.goals.away,
    kickoff_time: f.fixture.date,
    status: f.fixture.status.short,
  }))
}

export async function fetchCurrentGameweek(): Promise<number> {
  if (!API_KEY) return 1

  const res = await fetch(
    `${BASE_URL}/fixtures?league=${PL_LEAGUE_ID}&season=${SEASON}&next=1`,
    {
      headers: { 'x-apisports-key': API_KEY },
      next: { revalidate: 3600 },
    }
  )

  if (!res.ok) return 1
  const data = await res.json()
  if (!data.response?.length) return 1

  const round = data.response[0]?.league?.round as string
  return extractGameweek(round)
}

export async function fetchLiveFixtures(gameweek: number) {
  if (!API_KEY) throw new Error('API_FOOTBALL_KEY not configured')

  const res = await fetch(
    `${BASE_URL}/fixtures?league=${PL_LEAGUE_ID}&season=${SEASON}&round=Regular Season - ${gameweek}`,
    {
      headers: { 'x-apisports-key': API_KEY },
      cache: 'no-store',
    }
  )

  if (!res.ok) throw new Error(`API-Football error: ${res.status}`)
  const data = await res.json()

  return (data.response as ApiFixture[]).map(f => ({
    api_fixture_id: f.fixture.id,
    home_team_name: f.teams.home.name,
    away_team_name: f.teams.away.name,
    home_score: f.goals.home,
    away_score: f.goals.away,
    status: f.fixture.status.short,
    result_for: (teamApiId: number) => {
      if (f.fixture.status.short !== 'FT') return null
      const homeWon = (f.goals.home ?? 0) > (f.goals.away ?? 0)
      const awayWon = (f.goals.away ?? 0) > (f.goals.home ?? 0)
      if (f.teams.home.id === teamApiId) return homeWon ? 'win' : awayWon ? 'loss' : 'draw'
      if (f.teams.away.id === teamApiId) return awayWon ? 'win' : homeWon ? 'loss' : 'draw'
      return null
    },
  }))
}

// Determine if a team won their fixture
export function getTeamResult(
  fixtures: Array<{ home_team_name: string; away_team_name: string; home_score: number | null; away_score: number | null; status: string }>,
  teamName: string
): 'win' | 'loss' | 'draw' | 'pending' {
  const fixture = fixtures.find(
    f => f.home_team_name === teamName || f.away_team_name === teamName
  )
  if (!fixture) return 'pending'
  if (fixture.status !== 'FT') return 'pending'

  const homeScore = fixture.home_score ?? 0
  const awayScore = fixture.away_score ?? 0

  if (homeScore === awayScore) return 'draw'
  const isHome = fixture.home_team_name === teamName
  return (isHome ? homeScore > awayScore : awayScore > homeScore) ? 'win' : 'loss'
}
