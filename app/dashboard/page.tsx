import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import LeagueCard from '@/components/LeagueCard'
import { League, Pick } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  // Get user's profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Get all leagues the user is in
  const { data: memberships } = await supabase
    .from('league_members')
    .select('league_id, status, eliminated_round')
    .eq('user_id', user.id)

  const leagueIds = memberships?.map(m => m.league_id) || []

  let leagues: League[] = []
  if (leagueIds.length > 0) {
    const { data: leagueData } = await supabase
      .from('leagues')
      .select('*')
      .in('id', leagueIds)
      .order('created_at', { ascending: false })

    if (leagueData) {
      // Get member counts and current picks for each league
      leagues = await Promise.all(leagueData.map(async (league) => {
        const membership = memberships?.find(m => m.league_id === league.id)

        // Member counts
        const { count: totalCount } = await supabase
          .from('league_members')
          .select('*', { count: 'exact', head: true })
          .eq('league_id', league.id)

        const { count: activeCount } = await supabase
          .from('league_members')
          .select('*', { count: 'exact', head: true })
          .eq('league_id', league.id)
          .eq('status', 'active')

        // Current pick
        const { data: round } = await supabase
          .from('rounds')
          .select('id')
          .eq('league_id', league.id)
          .eq('gameweek', league.current_gameweek)
          .single()

        let currentPick: Pick | null = null
        if (round) {
          const { data: pickData } = await supabase
            .from('picks')
            .select('*')
            .eq('round_id', round.id)
            .eq('user_id', user.id)
            .single()
          currentPick = pickData
        }

        return {
          ...league,
          member_count: totalCount || 0,
          active_member_count: activeCount || 0,
          user_status: membership?.status,
          user_pick: currentPick,
        }
      }))
    }
  }

  const myLeagues = leagues.filter(l => l.admin_id === user.id)
  const joinedLeagues = leagues.filter(l => l.admin_id !== user.id)
  const activeLeagues = leagues.filter(l => l.status === 'active')
  const needsPick = activeLeagues.filter(l =>
    l.user_status === 'active' && !l.user_pick
  )

  const displayName = profile?.display_name || user.user_metadata?.full_name || user.email?.split('@')[0]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-white">
          Hey, {displayName?.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          {activeLeagues.length > 0
            ? `You're in ${activeLeagues.length} active league${activeLeagues.length !== 1 ? 's' : ''}`
            : 'Join or create a league to get started'}
        </p>
      </div>

      {/* Action needed banner */}
      {needsPick.length > 0 && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="text-orange-400 font-bold text-sm">
                {needsPick.length} league{needsPick.length !== 1 ? 's need' : ' needs'} your pick!
              </p>
              <p className="text-orange-300/70 text-xs mt-0.5">Make your picks before the first game kicks off</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {needsPick.map(l => (
              <Link
                key={l.id}
                href={`/leagues/${l.id}/pick`}
                className="bg-orange-500 hover:bg-orange-400 text-black font-bold text-xs px-3 py-1.5 rounded-lg transition-colors"
              >
                Pick for {l.name} →
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/leagues/create"
          className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 rounded-xl p-4 text-center transition-colors"
        >
          <div className="text-2xl mb-1">+</div>
          <div className="text-green-400 font-bold text-sm">Create League</div>
          <div className="text-slate-500 text-xs mt-0.5">Set up your own</div>
        </Link>
        <Link
          href="/leagues"
          className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl p-4 text-center transition-colors"
        >
          <div className="text-2xl mb-1">🔗</div>
          <div className="text-white font-bold text-sm">Join League</div>
          <div className="text-slate-500 text-xs mt-0.5">Use an invite code</div>
        </Link>
      </div>

      {/* Admin leagues */}
      {myLeagues.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Your Leagues (Admin)</h2>
          <div className="space-y-3">
            {myLeagues.map(league => (
              <LeagueCard key={league.id} league={league} isAdmin />
            ))}
          </div>
        </section>
      )}

      {/* Joined leagues */}
      {joinedLeagues.length > 0 && (
        <section>
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Leagues You've Joined</h2>
          <div className="space-y-3">
            {joinedLeagues.map(league => (
              <LeagueCard key={league.id} league={league} />
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {leagues.length === 0 && (
        <div className="text-center py-12 bg-slate-800 rounded-xl border border-slate-700">
          <div className="text-4xl mb-3">⚽</div>
          <h3 className="text-white font-bold mb-2">No leagues yet</h3>
          <p className="text-slate-400 text-sm mb-6">Create a new league or ask a friend for their invite code</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link href="/leagues/create" className="bg-green-500 hover:bg-green-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition-colors">
              Create a League
            </Link>
            <Link href="/leagues" className="bg-slate-700 hover:bg-slate-600 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors">
              Join with Code
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
