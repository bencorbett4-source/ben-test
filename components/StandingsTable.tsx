'use client'

import { useState } from 'react'
import { StandingsRow } from '@/types'
import { cn } from '@/lib/utils'

interface StandingsTableProps {
  standings: StandingsRow[]
  currentGameweek: number
  currentUserId?: string
}

export default function StandingsTable({ standings, currentGameweek, currentUserId }: StandingsTableProps) {
  const [expandedUser, setExpandedUser] = useState<string | null>(null)

  const active = standings.filter(s => s.status === 'active')
  const winners = standings.filter(s => s.status === 'winner')
  const eliminated = standings.filter(s => s.status === 'eliminated')
    .sort((a, b) => (b.eliminated_round || 0) - (a.eliminated_round || 0))

  const getResultBadge = (result: string | undefined) => {
    switch (result) {
      case 'survived':
        return <span className="text-xs font-bold text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">✓ Safe</span>
      case 'eliminated':
        return <span className="text-xs font-bold text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full">✗ Out</span>
      case 'pending':
        return <span className="text-xs font-bold text-yellow-400 bg-yellow-400/10 px-2 py-0.5 rounded-full">⏳ Pending</span>
      default:
        return <span className="text-xs font-bold text-slate-500 bg-slate-700 px-2 py-0.5 rounded-full">No pick</span>
    }
  }

  const renderRow = (row: StandingsRow, index: number, badge?: React.ReactNode) => {
    const isCurrentUser = row.user_id === currentUserId
    const isExpanded = expandedUser === row.user_id
    const initials = (row.display_name || row.email || '?')[0].toUpperCase()

    return (
      <div key={row.user_id}>
        <div
          className={cn(
            'flex items-center gap-3 px-4 py-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800/50 transition-colors',
            isCurrentUser && 'bg-green-500/5 border-l-2 border-l-green-500'
          )}
          onClick={() => setExpandedUser(isExpanded ? null : row.user_id)}
        >
          {/* Rank */}
          <span className="text-slate-500 text-sm w-6 text-center flex-shrink-0">
            {badge || (index + 1)}
          </span>

          {/* Avatar */}
          {row.avatar_url ? (
            <img src={row.avatar_url} alt="" className="w-8 h-8 rounded-full flex-shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-300 flex-shrink-0">
              {initials}
            </div>
          )}

          {/* Name */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn('text-sm font-medium truncate', isCurrentUser ? 'text-green-400' : 'text-white')}>
                {row.display_name || row.email?.split('@')[0] || 'Unknown'}
                {isCurrentUser && <span className="text-xs text-slate-500 ml-1">(you)</span>}
              </span>
            </div>
            {row.current_pick && (
              <div className="flex items-center gap-1 mt-0.5">
                {row.current_pick.team_logo && (
                  <img src={row.current_pick.team_logo} alt="" className="w-3.5 h-3.5 object-contain" />
                )}
                <span className="text-xs text-slate-400 truncate">{row.current_pick.team_picked}</span>
              </div>
            )}
          </div>

          {/* Result */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {row.current_pick
              ? getResultBadge(row.current_pick.result)
              : row.status === 'eliminated'
              ? <span className="text-xs text-slate-500">GW{row.eliminated_round}</span>
              : <span className="text-xs text-slate-500">No pick</span>
            }
            <svg
              className={cn('w-4 h-4 text-slate-600 transition-transform', isExpanded && 'rotate-180')}
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Expanded: used teams */}
        {isExpanded && (
          <div className="px-4 py-3 bg-slate-900 border-b border-slate-800">
            <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">Used Teams</p>
            {row.used_teams.length === 0 ? (
              <p className="text-xs text-slate-600">No teams used yet</p>
            ) : (
              <div className="flex flex-wrap gap-1">
                {row.used_teams.map(team => (
                  <span key={team} className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded-md">
                    {team}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
      {/* Winners */}
      {winners.length > 0 && (
        <>
          <div className="px-4 py-2 bg-yellow-500/10 border-b border-yellow-500/20">
            <span className="text-xs font-bold text-yellow-400 uppercase tracking-wide">🏆 Winner{winners.length > 1 ? 's' : ''}</span>
          </div>
          {winners.map((row, i) => renderRow(row, i, '🏆'))}
        </>
      )}

      {/* Active */}
      {active.length > 0 && (
        <>
          <div className="px-4 py-2 bg-green-500/5 border-b border-slate-800">
            <span className="text-xs font-bold text-green-400 uppercase tracking-wide">
              ✅ Still In — {active.length} player{active.length !== 1 ? 's' : ''}
            </span>
          </div>
          {active.map((row, i) => renderRow(row, i))}
        </>
      )}

      {/* Eliminated */}
      {eliminated.length > 0 && (
        <>
          <div className="px-4 py-2 border-b border-slate-800">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              ❌ Eliminated — {eliminated.length} player{eliminated.length !== 1 ? 's' : ''}
            </span>
          </div>
          {eliminated.map((row, i) => renderRow(row, i))}
        </>
      )}

      {standings.length === 0 && (
        <div className="px-4 py-12 text-center text-slate-500">
          No players yet
        </div>
      )}
    </div>
  )
}
