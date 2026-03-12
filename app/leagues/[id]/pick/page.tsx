import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import PickClient from './PickClient'

export default async function PickPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: league } = await supabase
    .from('leagues')
    .select('*')
    .eq('id', id)
    .single()

  if (!league) notFound()

  // Check membership
  const { data: membership } = await supabase
    .from('league_members')
    .select('*')
    .eq('league_id', id)
    .eq('user_id', user.id)
    .single()

  if (!membership) redirect(`/join/${league.invite_code}`)
  if (membership.status === 'eliminated') {
    redirect(`/leagues/${id}?eliminated=1`)
  }

  // Get current round
  const { data: round } = await supabase
    .from('rounds')
    .select('*')
    .eq('league_id', id)
    .eq('gameweek', league.current_gameweek)
    .single()

  if (!round) notFound()

  // Get current pick
  const { data: currentPick } = await supabase
    .from('picks')
    .select('*')
    .eq('round_id', round.id)
    .eq('user_id', user.id)
    .maybeSingle()

  // Get used teams (for this season_number)
  const { data: usedTeams } = await supabase
    .from('used_teams')
    .select('team_name, team_api_id')
    .eq('league_id', id)
    .eq('user_id', user.id)
    .eq('season_number', league.season_number)

  // Fetch fixtures from DB for current gameweek
  const { data: fixtures } = await supabase
    .from('fixtures')
    .select('*')
    .eq('gameweek', league.current_gameweek)
    .eq('season', '2024')
    .order('kickoff_time')

  const isLocked = round.status === 'locked' || round.status === 'completed'

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <a href={`/leagues/${id}`} className="text-slate-400 hover:text-white transition-colors">←</a>
        <div>
          <h1 className="text-xl font-black text-white">Make Your Pick</h1>
          <p className="text-slate-400 text-xs">{league.name} · Gameweek {league.current_gameweek}</p>
        </div>
      </div>

      {/* Rules reminder */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-xs text-slate-400 space-y-1">
        <p>• Pick one team you think will <strong className="text-white">win</strong> their match</p>
        <p>• Each team can only be used <strong className="text-white">once per season</strong></p>
        <p>• Picks lock when the <strong className="text-white">first match kicks off</strong></p>
        <p>• Draw or loss = eliminated ❌</p>
      </div>

      <PickClient
        leagueId={id}
        roundId={round.id}
        gameweek={league.current_gameweek}
        fixtures={fixtures || []}
        usedTeams={usedTeams?.map(t => t.team_name) || []}
        currentPick={currentPick}
        isLocked={isLocked}
        userId={user.id}
      />
    </div>
  )
}
