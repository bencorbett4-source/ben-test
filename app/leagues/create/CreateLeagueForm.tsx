'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { generateInviteCode, getEliminationModeLabel } from '@/lib/utils'
import { EliminationMode } from '@/types'

const ELIMINATION_MODES: { value: EliminationMode; label: string; desc: string }[] = [
  { value: 'split_pot', label: 'Split Pot', desc: 'Everyone still in shares the prize pot' },
  { value: 'replay', label: 'Replay Round', desc: 'Admin triggers a bonus replay round' },
  { value: 'rollover', label: 'Rollover', desc: 'All players re-enter, prize pot doubles' },
  { value: 'admin_decides', label: 'Admin Decides', desc: 'Admin manually resolves the situation' },
]

export default function CreateLeagueForm({ userId }: { userId: string }) {
  const [name, setName] = useState('')
  const [maxPlayers, setMaxPlayers] = useState(20)
  const [eliminationMode, setEliminationMode] = useState<EliminationMode>('admin_decides')
  const [prizePot, setPrizePot] = useState('')
  const [prizeCurrency, setPrizeCurrency] = useState('GBP')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError(null)

    try {
      const inviteCode = generateInviteCode()
      const currentGameweek = 1 // Will be updated by admin

      const { data: league, error: leagueError } = await supabase
        .from('leagues')
        .insert({
          name: name.trim(),
          admin_id: userId,
          invite_code: inviteCode,
          season: '2024',
          elimination_mode: eliminationMode,
          prize_pot: prizePot ? parseFloat(prizePot) : 0,
          prize_currency: prizeCurrency,
          status: 'active',
          current_gameweek: currentGameweek,
          season_number: 1,
          max_players: maxPlayers,
        })
        .select()
        .single()

      if (leagueError) throw leagueError

      // Auto-join admin as member
      await supabase.from('league_members').insert({
        league_id: league.id,
        user_id: userId,
        status: 'active',
      })

      // Create first round
      await supabase.from('rounds').insert({
        league_id: league.id,
        gameweek: currentGameweek,
        status: 'open',
      })

      router.push(`/leagues/${league.id}/admin?created=1`)
    } catch (err: any) {
      setError(err.message || 'Failed to create league')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* League name */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">League Name *</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. The Office League 2024"
          maxLength={60}
          required
          className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 transition-colors"
        />
      </div>

      {/* Max players */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Max Players</label>
        <select
          value={maxPlayers}
          onChange={e => setMaxPlayers(Number(e.target.value))}
          className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
        >
          {[5, 10, 20, 30, 50, 100, 200, 500].map(n => (
            <option key={n} value={n}>{n} players</option>
          ))}
        </select>
      </div>

      {/* Elimination mode */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">If Everyone Gets Knocked Out</label>
        <div className="space-y-2">
          {ELIMINATION_MODES.map(mode => (
            <label key={mode.value} className="flex items-start gap-3 bg-slate-800 border border-slate-700 rounded-xl p-3 cursor-pointer hover:border-slate-600 transition-colors has-[:checked]:border-green-500 has-[:checked]:bg-green-500/5">
              <input
                type="radio"
                name="elimination_mode"
                value={mode.value}
                checked={eliminationMode === mode.value}
                onChange={() => setEliminationMode(mode.value)}
                className="mt-0.5 accent-green-500"
              />
              <div>
                <div className="text-white text-sm font-medium">{mode.label}</div>
                <div className="text-slate-400 text-xs mt-0.5">{mode.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Prize pot */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Prize Pot (optional)</label>
        <div className="flex gap-2">
          <select
            value={prizeCurrency}
            onChange={e => setPrizeCurrency(e.target.value)}
            className="bg-slate-800 border border-slate-600 rounded-xl px-3 py-3 text-white text-sm focus:outline-none focus:border-green-500 transition-colors"
          >
            <option value="GBP">£ GBP</option>
            <option value="EUR">€ EUR</option>
            <option value="USD">$ USD</option>
          </select>
          <input
            type="number"
            value={prizePot}
            onChange={e => setPrizePot(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 transition-colors"
          />
        </div>
        <p className="text-slate-500 text-xs mt-1">Displayed to all players. No actual payment is processed.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !name.trim()}
        className="w-full bg-green-500 hover:bg-green-400 disabled:bg-slate-700 disabled:text-slate-500 text-black font-bold py-3.5 rounded-xl text-sm transition-colors"
      >
        {loading ? 'Creating...' : 'Create League →'}
      </button>
    </form>
  )
}
