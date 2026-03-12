import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import StandingsTable from '@/components/StandingsTable'
import CopyButton from '@/components/CopyButton'
import { StandingsRow } from '@/types'
import { getEliminationModeLabel, formatDateTime } from '@/lib/utils'

export default async function LeaguePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  // Get league
  const { data: league } = await supabase
    .from('leagues')
    .select('*')
    .eq('id', id)
    .single()

  if (!league) notFound()

  // Check user is a member or admin
  const { data: membership } = await supabase
    .from('league_members')
    .select('*')
    .eq('league_id', id)
    .eq('user_id', user.id)
    .single()

  const isAdmin = league.admin_id === user.id
  if (!membership && !isAdmin) {
    redirect(`/join/${league.invite_code}`)
  }

  // Get current round
  const { data: round } = await supabase
    .from('rounds')
    .select('*')
    .eq('league_id', id)
    .eq('gameweek', league.current_gameweek)
    .single()

  // Get all members with profiles
  const { data: members } = await supabase
    .from('league_members')
    .select('*, profiles(id, display_name, email, avatar_url)')
    .eq('league_id', id)
    .order('joined_at')

  // Get all picks for current round
  const { data: currentPicks } = round
    ? await supabase
        .from('picks')
        .select('*')
        .eq('round_id', round.id)
    : { data: [] }

  // Get used teams for all members
  const { data: allUsedTeams } = await supabase
    .from('used_teams')
    .select('user_id, team_name')
    .eq('league_id', id)
    .eq('season_number', league.season_number)

  // Build standings
  const standings: StandingsRow[] = (members || []).map(member => {
    const profile = (member as any).profiles
    const currentPick = currentPicks?.find(p => p.user_id === member.user_id) || null
    const usedTeams = allUsedTeams?.filter(t => t.user_id === member.user_id).map(t => t.team_name) || []

    return {
      user_id: member.user_id,
      display_name: profile?.display_name,
      email: profile?.email,
      avatar_url: profile?.avatar_url,
      status: member.status,
      eliminated_round: member.eliminated_round,
      current_pick: currentPick,
      used_teams: usedTeams,
    }
  })

  const activeCount = members?.filter(m => m.status === 'active').length || 0
  const totalCount = members?.length || 0

  const currencySymbol = league.prize_currency === 'GBP' ? '£' : league.prize_currency === 'EUR' ? '€' : '$'

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-xl font-black text-white">{league.name}</h1>
            <p className="text-slate-400 text-xs mt-1">
              Invite code: <span className="font-mono font-bold text-slate-300">{league.invite_code}</span>
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {isAdmin && (
              <Link
                href={`/leagues/${id}/admin`}
                className="text-xs bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
              >
                ⚙️ Admin
              </Link>
            )}
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${
              league.status === 'active' ? 'text-green-400 bg-green-400/10' : 'text-slate-400 bg-slate-700'
            }`}>
              {league.status}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900 rounded-lg p-3 text-center">
            <div className="text-xl font-black text-white">{league.current_gameweek}</div>
            <div className="text-xs text-slate-500 mt-0.5">Gameweek</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-3 text-center">
            <div className="text-xl font-black text-green-400">{activeCount}</div>
            <div className="text-xs text-slate-500 mt-0.5">Still In</div>
          </div>
          <div className="bg-slate-900 rounded-lg p-3 text-center">
            <div className="text-xl font-black text-white">{totalCount}</div>
            <div className="text-xs text-slate-500 mt-0.5">Total</div>
          </div>
        </div>

        {/* Prize pot */}
        {league.prize_pot > 0 && (
          <div className="mt-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg px-4 py-2 text-center">
            <span className="text-yellow-400 font-bold">
              🏆 Prize Pot: {currencySymbol}{league.prize_pot.toFixed(2)}
              {league.season_number > 1 && ` (Season ${league.season_number})`}
            </span>
          </div>
        )}

        {/* Elimination mode */}
        <div className="mt-3 text-xs text-slate-500 text-center">
          If all out: {getEliminationModeLabel(league.elimination_mode)}
        </div>
      </div>

      {/* Round info */}
      {round && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-sm font-bold text-white">Gameweek {round.gameweek}</span>
              <span className={`ml-2 text-xs font-medium px-2 py-0.5 rounded-full ${
                round.status === 'open' ? 'text-green-400 bg-green-400/10' :
                round.status === 'locked' ? 'text-yellow-400 bg-yellow-400/10' :
                round.status === 'completed' ? 'text-slate-400 bg-slate-700' :
                'text-blue-400 bg-blue-400/10'
              }`}>
                {round.status === 'open' ? 'Picks Open' :
                 round.status === 'locked' ? '🔒 Locked' :
                 round.status === 'completed' ? 'Completed' :
                 'Processing'}
              </span>
            </div>
            {round.deadline && (
              <span className="text-xs text-slate-400">Deadline: {formatDateTime(round.deadline)}</span>
            )}
          </div>
        </div>
      )}

      {/* Your pick CTA */}
      {membership?.status === 'active' && league.status === 'active' && round?.status === 'open' && (
        <Link
          href={`/leagues/${id}/pick`}
          className="block bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-xl px-5 py-4 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-green-400 font-bold">
                {currentPicks?.find(p => p.user_id === user.id) ? '✓ Change Your Pick' : '⚡ Make Your Pick'}
              </div>
              <div className="text-slate-400 text-xs mt-0.5">
                {currentPicks?.find(p => p.user_id === user.id)
                  ? `Current: ${currentPicks.find(p => p.user_id === user.id)?.team_picked}`
                  : 'Pick a team to win this gameweek'}
              </div>
            </div>
            <span className="text-green-400 text-lg">→</span>
          </div>
        </Link>
      )}

      {/* Standings */}
      <section>
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Standings</h2>
        <StandingsTable
          standings={standings}
          currentGameweek={league.current_gameweek}
          currentUserId={user.id}
        />
      </section>

      {/* Share invite */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 text-center">
        <p className="text-slate-400 text-sm mb-2">Invite friends to join</p>
        <div className="flex items-center gap-2 justify-center">
          <span className="font-mono font-bold text-white text-lg tracking-widest">{league.invite_code}</span>
          <CopyButton text={`${process.env.NEXT_PUBLIC_APP_URL || ''}/join/${league.invite_code}`} />
        </div>
      </div>
    </div>
  )
}

