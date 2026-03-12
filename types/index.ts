export type EliminationMode = 'split_pot' | 'replay' | 'rollover' | 'admin_decides'
export type LeagueStatus = 'active' | 'completed' | 'paused'
export type RoundStatus = 'open' | 'locked' | 'processing' | 'completed'
export type PickResult = 'pending' | 'survived' | 'eliminated' | 'no_pick'
export type MemberStatus = 'active' | 'eliminated' | 'winner'

export interface Profile {
  id: string
  display_name: string | null
  email: string | null
  avatar_url: string | null
  created_at: string
}

export interface Team {
  id: number
  name: string
  short_name: string | null
  api_id: number | null
  logo_url: string | null
}

export interface Fixture {
  id: number
  api_fixture_id: number | null
  gameweek: number
  season: string
  home_team_id: number | null
  away_team_id: number | null
  home_team_name: string
  away_team_name: string
  home_team_logo: string | null
  away_team_logo: string | null
  home_score: number | null
  away_score: number | null
  kickoff_time: string
  status: string
}

export interface League {
  id: string
  name: string
  admin_id: string
  invite_code: string
  season: string
  elimination_mode: EliminationMode
  prize_pot: number
  prize_currency: string
  status: LeagueStatus
  current_gameweek: number
  max_players: number
  created_at: string
  season_number: number
  member_count?: number
  active_member_count?: number
  user_status?: MemberStatus
  user_pick?: Pick | null
}

export interface LeagueMember {
  id: string
  league_id: string
  user_id: string
  status: MemberStatus
  joined_at: string
  eliminated_round: number | null
  profile?: Profile
}

export interface Round {
  id: string
  league_id: string
  gameweek: number
  status: RoundStatus
  deadline: string | null
  created_at: string
}

export interface Pick {
  id: string
  round_id: string
  league_id: string
  user_id: string
  gameweek: number
  team_picked: string
  team_api_id: number | null
  team_logo: string | null
  result: PickResult
  fixture_id: number | null
  created_at: string
  updated_at: string
}

export interface UsedTeam {
  id: string
  league_id: string
  user_id: string
  team_api_id: number
  team_name: string
  season_number: number
  used_at: string
}

export interface StandingsRow {
  user_id: string
  display_name: string | null
  email: string | null
  avatar_url: string | null
  status: MemberStatus
  eliminated_round: number | null
  current_pick: Pick | null
  used_teams: string[]
}
