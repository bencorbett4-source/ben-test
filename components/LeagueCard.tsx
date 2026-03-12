import Link from 'next/link'
import { League } from '@/types'
import { cn } from '@/lib/utils'

interface LeagueCardProps {
  league: League
  isAdmin?: boolean
}

export default function LeagueCard({ league, isAdmin }: LeagueCardProps) {
  const statusColors = {
    active: 'text-green-400 bg-green-400/10',
    completed: 'text-yellow-400 bg-yellow-400/10',
    paused: 'text-slate-400 bg-slate-400/10',
  }

  const memberStatusColors = {
    active: 'text-green-400',
    eliminated: 'text-red-400',
    winner: 'text-yellow-400',
  }

  const userStatus = league.user_status

  return (
    <Link href={`/leagues/${league.id}`}>
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 hover:border-slate-600 hover:bg-slate-800/80 transition-all active:scale-[0.99]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-white text-base truncate">{league.name}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isAdmin ? '👑 You\'re the admin' : `Code: ${league.invite_code}`}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <span className={cn('text-xs font-bold px-2 py-0.5 rounded-full capitalize', statusColors[league.status] || 'text-slate-400 bg-slate-700')}>
              {league.status}
            </span>
            {userStatus && (
              <span className={cn('text-xs font-medium', memberStatusColors[userStatus] || 'text-slate-400')}>
                {userStatus === 'active' ? '✅ Still In' : userStatus === 'winner' ? '🏆 Winner' : '❌ Eliminated'}
              </span>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-xs">GW</span>
            <span className="text-white font-bold">{league.current_gameweek}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-xs">Active</span>
            <span className="text-white font-bold">{league.active_member_count ?? '—'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-xs">Total</span>
            <span className="text-white font-bold">{league.member_count ?? '—'}</span>
          </div>
          {league.prize_pot > 0 && (
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="text-yellow-400 font-bold text-sm">
                {league.prize_currency === 'GBP' ? '£' : league.prize_currency === 'EUR' ? '€' : '$'}
                {league.prize_pot.toFixed(0)}
              </span>
              <span className="text-slate-500 text-xs">pot</span>
            </div>
          )}
        </div>

        {/* Current pick */}
        {league.user_pick && (
          <div className="mt-3 pt-3 border-t border-slate-700 flex items-center gap-2">
            {league.user_pick.team_logo && (
              <img src={league.user_pick.team_logo} alt="" className="w-5 h-5 object-contain" />
            )}
            <span className="text-xs text-slate-400">
              GW{league.current_gameweek} pick: <span className="text-white">{league.user_pick.team_picked}</span>
            </span>
            {league.user_pick.result === 'pending' && (
              <span className="ml-auto text-xs text-yellow-400 bg-yellow-400/10 px-1.5 py-0.5 rounded">Pending</span>
            )}
            {league.user_pick.result === 'survived' && (
              <span className="ml-auto text-xs text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">✓ Safe</span>
            )}
          </div>
        )}

        {/* No pick warning */}
        {!league.user_pick && league.status === 'active' && userStatus === 'active' && (
          <div className="mt-3 pt-3 border-t border-slate-700">
            <span className="text-xs text-orange-400 font-medium">⚠ No pick yet — tap to pick!</span>
          </div>
        )}
      </div>
    </Link>
  )
}
