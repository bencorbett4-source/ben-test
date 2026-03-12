'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import CopyButton from '@/components/CopyButton'
import { cn } from '@/lib/utils'

interface AdminClientProps {
  league: any
  members: any[]
  round: any
  picks: any[]
  fixtures: any[]
  justCreated: boolean
}

export default function AdminClient({ league, members, round, picks, fixtures, justCreated }: AdminClientProps) {
  const [processing, setProcessing] = useState(false)
  const [processResult, setProcessResult] = useState<any>(null)
  const [processError, setProcessError] = useState<string | null>(null)
  const [fetchingFixtures, setFetchingFixtures] = useState(false)
  const [prizePot, setPrizePot] = useState(String(league.prize_pot || ''))
  const [savingPot, setSavingPot] = useState(false)
  const [gameweekInput, setGameweekInput] = useState(String(league.current_gameweek))
  const [savingGW, setSavingGW] = useState(false)

  const router = useRouter()
  const supabase = createClient()

  const inviteUrl = `${window.location.origin}/join/${league.invite_code}`
  const activeMembers = members.filter(m => m.status === 'active')
  const eliminatedMembers = members.filter(m => m.status === 'eliminated')
  const pickedCount = picks.filter(p => p.result === 'pending' || p.result === 'survived' || p.result === 'eliminated').length

  const handleFetchFixtures = async () => {
    setFetchingFixtures(true)
    try {
      const res = await fetch(`/api/fixtures?gameweek=${league.current_gameweek}`)
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      router.refresh()
    } catch (e: any) {
      alert('Failed to fetch fixtures: ' + e.message)
    } finally {
      setFetchingFixtures(false)
    }
  }

  const handleProcessResults = async () => {
    if (!confirm('Are you sure you want to process results? This will eliminate players and cannot be undone.')) return
    setProcessing(true)
    setProcessError(null)
    setProcessResult(null)

    try {
      const res = await fetch('/api/results/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ league_id: league.id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Processing failed')
      setProcessResult(data)
      router.refresh()
    } catch (e: any) {
      setProcessError(e.message)
    } finally {
      setProcessing(false)
    }
  }

  const handleUpdatePrizePot = async () => {
    setSavingPot(true)
    const { error } = await supabase
      .from('leagues')
      .update({ prize_pot: parseFloat(prizePot) || 0 })
      .eq('id', league.id)
    if (error) alert('Failed to update: ' + error.message)
    else router.refresh()
    setSavingPot(false)
  }

  const handleUpdateGameweek = async () => {
    setSavingGW(true)
    const gw = parseInt(gameweekInput)
    if (!gw || gw < 1 || gw > 38) {
      alert('Gameweek must be between 1 and 38')
      setSavingGW(false)
      return
    }

    const { error: leagueError } = await supabase
      .from('leagues')
      .update({ current_gameweek: gw })
      .eq('id', league.id)

    if (!leagueError) {
      // Ensure round exists for this gameweek
      await supabase.from('rounds').upsert(
        { league_id: league.id, gameweek: gw, status: 'open' },
        { onConflict: 'league_id,gameweek' }
      )
    }

    if (leagueError) alert('Failed: ' + leagueError.message)
    else router.refresh()
    setSavingGW(false)
  }

  const handleManualEliminate = async (userId: string, memberName: string) => {
    if (!confirm(`Eliminate ${memberName}?`)) return
    const { error } = await supabase
      .from('league_members')
      .update({ status: 'eliminated', eliminated_round: league.current_gameweek })
      .eq('league_id', league.id)
      .eq('user_id', userId)
    if (error) alert('Failed: ' + error.message)
    else router.refresh()
  }

  const handleReinstatePlayer = async (userId: string, memberName: string) => {
    if (!confirm(`Reinstate ${memberName} as active?`)) return
    const { error } = await supabase
      .from('league_members')
      .update({ status: 'active', eliminated_round: null })
      .eq('league_id', league.id)
      .eq('user_id', userId)
    if (error) alert('Failed: ' + error.message)
    else router.refresh()
  }

  const handleLeagueStatus = async (status: string) => {
    if (!confirm(`Set league status to "${status}"?`)) return
    const { error } = await supabase
      .from('leagues')
      .update({ status })
      .eq('id', league.id)
    if (error) alert('Failed: ' + error.message)
    else router.refresh()
  }

  const currencySymbol = league.prize_currency === 'GBP' ? '£' : league.prize_currency === 'EUR' ? '€' : '$'

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/leagues/${league.id}`} className="text-slate-400 hover:text-white transition-colors">←</Link>
        <div>
          <h1 className="text-xl font-black text-white">Admin Panel</h1>
          <p className="text-slate-400 text-xs">{league.name}</p>
        </div>
      </div>

      {/* Created banner */}
      {justCreated && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4">
          <h3 className="text-green-400 font-bold mb-1">🎉 League Created!</h3>
          <p className="text-slate-400 text-sm mb-3">Share your invite link with players to get them to join:</p>
          <div className="flex items-center gap-2 bg-slate-900 rounded-lg px-3 py-2">
            <span className="text-xs text-slate-300 flex-1 truncate font-mono">{inviteUrl}</span>
            <CopyButton text={inviteUrl} label="Copy Link" />
          </div>
          <p className="text-xs text-slate-500 mt-2">Or share invite code: <strong className="text-slate-300">{league.invite_code}</strong></p>
        </div>
      )}

      {/* League overview */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-4">League Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          {[
            { label: 'Gameweek', value: league.current_gameweek },
            { label: 'Active', value: activeMembers.length, color: 'text-green-400' },
            { label: 'Eliminated', value: eliminatedMembers.length, color: 'text-red-400' },
            { label: 'Total', value: members.length },
          ].map(stat => (
            <div key={stat.label} className="bg-slate-900 rounded-lg p-3 text-center">
              <div className={cn('text-xl font-black', stat.color || 'text-white')}>{stat.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Picks status */}
        <div className="text-sm text-slate-400">
          GW{league.current_gameweek} picks: <span className="text-white font-bold">{pickedCount}</span> / {activeMembers.length} submitted
          {round && (
            <span className={cn('ml-2 text-xs font-medium px-1.5 py-0.5 rounded', {
              'text-green-400 bg-green-400/10': round.status === 'open',
              'text-yellow-400 bg-yellow-400/10': round.status === 'locked',
              'text-slate-400 bg-slate-700': round.status === 'completed',
            })}>
              {round.status}
            </span>
          )}
        </div>
      </div>

      {/* Invite section */}
      {!justCreated && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <h2 className="text-white font-bold mb-3">Invite Players</h2>
          <div className="flex items-center gap-2 bg-slate-900 rounded-lg px-3 py-2 mb-2">
            <span className="text-xs text-slate-300 flex-1 truncate font-mono">{inviteUrl}</span>
            <CopyButton text={inviteUrl} label="Copy" />
          </div>
          <p className="text-xs text-slate-500">
            Or share code: <strong className="text-slate-300 font-mono">{league.invite_code}</strong>
          </p>
        </div>
      )}

      {/* Gameweek control */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-3">Current Gameweek</h2>
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={gameweekInput}
            onChange={e => setGameweekInput(e.target.value)}
            min="1"
            max="38"
            className="w-24 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500"
          />
          <button
            onClick={handleUpdateGameweek}
            disabled={savingGW}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {savingGW ? 'Saving...' : 'Update GW'}
          </button>
          <button
            onClick={handleFetchFixtures}
            disabled={fetchingFixtures}
            className="bg-slate-700 hover:bg-slate-600 text-white font-medium px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {fetchingFixtures ? 'Fetching...' : '🔄 Fetch Fixtures'}
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          Fetch fixtures pulls the latest Premier League schedule from the football API.
          Do this at the start of each gameweek.
        </p>
      </div>

      {/* Fixtures preview */}
      {fixtures.length > 0 && (
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <h2 className="text-white font-bold mb-3">GW{league.current_gameweek} Fixtures</h2>
          <div className="space-y-2">
            {fixtures.map((f: any) => (
              <div key={f.id} className="flex items-center gap-2 text-sm">
                {f.home_team_logo && <img src={f.home_team_logo} alt="" className="w-5 h-5 object-contain" />}
                <span className="flex-1 text-slate-300">
                  {f.home_team_name} <span className="text-slate-500">vs</span> {f.away_team_name}
                </span>
                {f.away_team_logo && <img src={f.away_team_logo} alt="" className="w-5 h-5 object-contain" />}
                <span className={cn('text-xs font-mono', f.status === 'FT' ? 'text-green-400' : 'text-slate-500')}>
                  {f.status === 'FT' ? `${f.home_score}-${f.away_score}` : f.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Process results */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-1">Process Results</h2>
        <p className="text-slate-400 text-sm mb-4">
          Run this after all GW{league.current_gameweek} fixtures have finished. It will evaluate picks,
          eliminate players, send emails, and advance to the next round.
        </p>

        {processResult && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 mb-4">
            <p className="text-green-400 font-bold text-sm">✅ Results processed!</p>
            <p className="text-slate-400 text-xs mt-1">
              Survived: {processResult.survived} · Eliminated: {processResult.eliminated} · No pick: {processResult.no_pickers} · Remaining: {processResult.remaining}
            </p>
          </div>
        )}

        {processError && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-4">
            <p className="text-red-400 text-sm font-bold">Error</p>
            <p className="text-red-300 text-xs mt-1">{processError}</p>
          </div>
        )}

        <button
          onClick={handleProcessResults}
          disabled={processing || round?.status === 'completed'}
          className="bg-red-600 hover:bg-red-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
        >
          {processing ? '⏳ Processing...' : round?.status === 'completed' ? '✓ Already Processed' : '⚡ Process GW Results'}
        </button>
      </div>

      {/* Prize pot */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-3">Prize Pot</h2>
        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm">{currencySymbol}</span>
          <input
            type="number"
            value={prizePot}
            onChange={e => setPrizePot(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-green-500"
          />
          <button
            onClick={handleUpdatePrizePot}
            disabled={savingPot}
            className="bg-yellow-500 hover:bg-yellow-400 text-black font-bold px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            {savingPot ? 'Saving...' : 'Update'}
          </button>
        </div>
        {league.season_number > 1 && (
          <p className="text-xs text-slate-500 mt-2">Season {league.season_number} pot. Will double on rollover.</p>
        )}
      </div>

      {/* Members management */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-3">Players ({members.length})</h2>

        {/* Active members */}
        {activeMembers.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-bold text-green-400 uppercase tracking-wide mb-2">Active ({activeMembers.length})</p>
            <div className="space-y-2">
              {activeMembers.map(member => {
                const profile = member.profiles
                const pick = picks.find((p: any) => p.user_id === member.user_id)
                return (
                  <div key={member.user_id} className="flex items-center gap-3 bg-slate-900 rounded-lg px-3 py-2">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-white truncate">
                        {profile?.display_name || profile?.email?.split('@')[0] || 'Unknown'}
                      </div>
                      {pick ? (
                        <div className="text-xs text-slate-500">
                          Pick: {pick.team_picked}
                          <span className={cn('ml-1', pick.result === 'survived' ? 'text-green-400' : pick.result === 'eliminated' ? 'text-red-400' : 'text-yellow-400')}>
                            ({pick.result})
                          </span>
                        </div>
                      ) : (
                        <div className="text-xs text-orange-400">No pick yet</div>
                      )}
                    </div>
                    <button
                      onClick={() => handleManualEliminate(member.user_id, profile?.display_name || 'player')}
                      className="text-xs text-red-400 hover:text-red-300 bg-red-400/10 px-2 py-1 rounded transition-colors"
                    >
                      Eliminate
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Eliminated members */}
        {eliminatedMembers.length > 0 && (
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">Eliminated ({eliminatedMembers.length})</p>
            <div className="space-y-2">
              {eliminatedMembers.map(member => {
                const profile = member.profiles
                return (
                  <div key={member.user_id} className="flex items-center gap-3 bg-slate-900 rounded-lg px-3 py-2 opacity-60">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-400 truncate">
                        {profile?.display_name || profile?.email?.split('@')[0] || 'Unknown'}
                      </div>
                      <div className="text-xs text-slate-600">Out at GW{member.eliminated_round}</div>
                    </div>
                    <button
                      onClick={() => handleReinstatePlayer(member.user_id, profile?.display_name || 'player')}
                      className="text-xs text-green-400 hover:text-green-300 bg-green-400/10 px-2 py-1 rounded transition-colors"
                    >
                      Reinstate
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* League status */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-3">League Status</h2>
        <div className="flex gap-2 flex-wrap">
          {['active', 'paused', 'completed'].map(status => (
            <button
              key={status}
              onClick={() => handleLeagueStatus(status)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize',
                league.status === status
                  ? 'bg-green-500 text-black'
                  : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
