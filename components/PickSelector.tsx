'use client'

import { useState } from 'react'
import { Fixture } from '@/types'
import { cn, formatKickoff } from '@/lib/utils'

interface Team {
  name: string
  logo: string | null
  apiId: number | null
  isUsed: boolean
  isHome: boolean
  fixture: Fixture
}

interface PickSelectorProps {
  fixtures: Fixture[]
  usedTeamNames: string[]
  currentPick: { team_picked: string; team_logo: string | null } | null
  onPick: (team: { name: string; logo: string | null; apiId: number | null; fixtureId: number }) => Promise<void>
  isLocked: boolean
}

export default function PickSelector({ fixtures, usedTeamNames, currentPick, onPick, isLocked }: PickSelectorProps) {
  const [selected, setSelected] = useState<string | null>(currentPick?.team_picked || null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const usedSet = new Set(usedTeamNames)

  // Build flat team list from fixtures
  const teams: Team[] = fixtures.flatMap(f => [
    {
      name: f.home_team_name,
      logo: f.home_team_logo,
      apiId: f.home_team_id,
      isUsed: usedSet.has(f.home_team_name),
      isHome: true,
      fixture: f,
    },
    {
      name: f.away_team_name,
      logo: f.away_team_logo,
      apiId: f.away_team_id,
      isUsed: usedSet.has(f.away_team_name),
      isHome: false,
      fixture: f,
    },
  ])

  const handleConfirm = async () => {
    if (!selected) return
    const team = teams.find(t => t.name === selected)
    if (!team) return

    setSaving(true)
    setError(null)
    try {
      await onPick({
        name: team.name,
        logo: team.logo,
        apiId: team.apiId,
        fixtureId: team.fixture.id,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e: any) {
      setError(e.message || 'Failed to save pick')
    } finally {
      setSaving(false)
    }
  }

  if (isLocked) {
    return (
      <div className="bg-slate-800 rounded-xl p-6 text-center border border-slate-700">
        <div className="text-3xl mb-3">🔒</div>
        <h3 className="text-white font-bold mb-2">Picks are locked</h3>
        <p className="text-slate-400 text-sm">The first game has kicked off. No more changes allowed.</p>
        {currentPick && (
          <div className="mt-4 flex items-center justify-center gap-3 bg-slate-700 rounded-lg px-4 py-3 inline-flex mx-auto">
            {currentPick.team_logo && (
              <img src={currentPick.team_logo} alt="" className="w-8 h-8 object-contain" />
            )}
            <span className="text-white font-medium">Your pick: {currentPick.team_picked}</span>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Current pick indicator */}
      {currentPick && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3 flex items-center gap-3">
          <span className="text-green-400 text-lg">✓</span>
          {currentPick.team_logo && (
            <img src={currentPick.team_logo} alt="" className="w-6 h-6 object-contain" />
          )}
          <span className="text-green-400 font-medium text-sm">
            Current pick: <strong>{currentPick.team_picked}</strong> — tap another team to change
          </span>
        </div>
      )}

      {/* Fixtures with pick cards */}
      <div className="space-y-3">
        {fixtures.map(fixture => {
          const homeTeam = teams.find(t => t.name === fixture.home_team_name && t.isHome)!
          const awayTeam = teams.find(t => t.name === fixture.away_team_name && !t.isHome)!

          return (
            <div key={fixture.id} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
              {/* Kickoff time */}
              <div className="px-4 py-2 bg-slate-900 border-b border-slate-700">
                <span className="text-xs text-slate-500">{formatKickoff(fixture.kickoff_time)}</span>
              </div>

              {/* Teams */}
              <div className="flex">
                {/* Home team */}
                <TeamCard
                  team={homeTeam}
                  isSelected={selected === homeTeam.name}
                  onSelect={() => !homeTeam.isUsed && setSelected(homeTeam.name)}
                />

                {/* VS divider */}
                <div className="flex items-center px-2 bg-slate-800 flex-shrink-0">
                  <span className="text-xs text-slate-600 font-bold">VS</span>
                </div>

                {/* Away team */}
                <TeamCard
                  team={awayTeam}
                  isSelected={selected === awayTeam.name}
                  onSelect={() => !awayTeam.isUsed && setSelected(awayTeam.name)}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* Confirm button */}
      {selected && (
        <div className="sticky bottom-4">
          <button
            onClick={handleConfirm}
            disabled={saving || (selected === currentPick?.team_picked)}
            className={cn(
              'w-full py-4 rounded-xl font-bold text-base transition-all',
              saved
                ? 'bg-green-500 text-black'
                : saving
                ? 'bg-slate-700 text-slate-400'
                : selected === currentPick?.team_picked
                ? 'bg-slate-700 text-slate-500'
                : 'bg-green-500 hover:bg-green-400 text-black shadow-lg shadow-green-500/20'
            )}
          >
            {saving ? 'Saving...' : saved ? '✓ Pick Saved!' : `Confirm Pick: ${selected}`}
          </button>
          {error && <p className="text-red-400 text-sm mt-2 text-center">{error}</p>}
        </div>
      )}

      {fixtures.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          No fixtures available for this gameweek
        </div>
      )}
    </div>
  )
}

function TeamCard({ team, isSelected, onSelect }: {
  team: Team
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <button
      onClick={onSelect}
      disabled={team.isUsed}
      className={cn(
        'flex-1 flex flex-col items-center gap-2 py-4 px-2 transition-all',
        isSelected
          ? 'bg-green-500/20 border-2 border-green-500 rounded-lg m-1'
          : team.isUsed
          ? 'opacity-30 cursor-not-allowed'
          : 'hover:bg-slate-700/50 cursor-pointer'
      )}
    >
      {team.logo ? (
        <img
          src={team.logo}
          alt={team.name}
          className="w-12 h-12 object-contain"
        />
      ) : (
        <div className="w-12 h-12 bg-slate-700 rounded-full flex items-center justify-center text-lg">
          ⚽
        </div>
      )}
      <span className={cn(
        'text-xs font-medium text-center leading-tight',
        isSelected ? 'text-green-400' : team.isUsed ? 'text-slate-600' : 'text-slate-300'
      )}>
        {team.name}
      </span>
      {team.isUsed && (
        <span className="text-xs text-red-400 font-medium">Used</span>
      )}
      {isSelected && (
        <span className="text-xs text-green-400 font-bold">✓ Selected</span>
      )}
    </button>
  )
}
