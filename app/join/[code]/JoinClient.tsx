'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getEliminationModeLabel } from '@/lib/utils'

export default function JoinClient({
  league,
  userId,
  memberCount,
}: {
  league: any
  userId: string
  memberCount: number
}) {
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const isFull = memberCount >= league.max_players
  const currencySymbol = league.prize_currency === 'GBP' ? '£' : league.prize_currency === 'EUR' ? '€' : '$'

  const handleJoin = async () => {
    setJoining(true)
    setError(null)

    try {
      // Join the league
      const { error: joinError } = await supabase
        .from('league_members')
        .insert({
          league_id: league.id,
          user_id: userId,
          status: 'active',
        })

      if (joinError) throw joinError

      router.push(`/leagues/${league.id}?joined=1`)
    } catch (e: any) {
      setError(e.message || 'Failed to join')
      setJoining(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* League card */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 text-center">
        <div className="text-4xl mb-4">⚽</div>
        <h1 className="text-2xl font-black text-white mb-1">{league.name}</h1>
        <p className="text-slate-400 text-sm mb-5">You&apos;ve been invited to join this league</p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-slate-900 rounded-xl p-3">
            <div className="text-lg font-black text-white">{memberCount}</div>
            <div className="text-xs text-slate-500">Players</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-3">
            <div className="text-lg font-black text-white">GW{league.current_gameweek}</div>
            <div className="text-xs text-slate-500">Current GW</div>
          </div>
        </div>

        {league.prize_pot > 0 && (
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2 mb-4">
            <span className="text-yellow-400 font-bold">
              🏆 Prize Pot: {currencySymbol}{league.prize_pot.toFixed(2)}
            </span>
          </div>
        )}

        <div className="text-xs text-slate-500 mb-5">
          If all out: {getEliminationModeLabel(league.elimination_mode)}
        </div>

        {/* Rules */}
        <div className="bg-slate-900 rounded-xl p-4 text-left mb-5 space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">How it works</p>
          <p className="text-xs text-slate-400">• Pick one PL team to win each gameweek</p>
          <p className="text-xs text-slate-400">• Each team can only be used <strong className="text-white">once per season</strong></p>
          <p className="text-xs text-slate-400">• Win = survive, draw/loss = eliminated</p>
          <p className="text-xs text-slate-400">• Last player standing wins!</p>
        </div>

        {isFull ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <p className="text-red-400 font-bold text-sm">League is full</p>
            <p className="text-red-300/70 text-xs mt-1">Maximum {league.max_players} players reached</p>
          </div>
        ) : (
          <>
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 mb-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}
            <button
              onClick={handleJoin}
              disabled={joining}
              className="w-full bg-green-500 hover:bg-green-400 text-black font-bold py-3.5 rounded-xl text-sm transition-colors disabled:opacity-60"
            >
              {joining ? 'Joining...' : '⚡ Join League'}
            </button>
          </>
        )}
      </div>

      <div className="text-center">
        <a href="/dashboard" className="text-slate-500 text-sm hover:text-slate-400">← Back to dashboard</a>
      </div>
    </div>
  )
}
