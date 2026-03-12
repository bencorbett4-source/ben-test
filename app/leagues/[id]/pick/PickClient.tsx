'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import PickSelector from '@/components/PickSelector'
import { Fixture, Pick } from '@/types'

interface PickClientProps {
  leagueId: string
  roundId: string
  gameweek: number
  fixtures: Fixture[]
  usedTeams: string[]
  currentPick: Pick | null
  isLocked: boolean
  userId: string
}

export default function PickClient({
  leagueId,
  roundId,
  gameweek,
  fixtures: initialFixtures,
  usedTeams,
  currentPick,
  isLocked,
  userId,
}: PickClientProps) {
  const [fixtures, setFixtures] = useState<Fixture[]>(initialFixtures)
  const [loading, setLoading] = useState(initialFixtures.length === 0)
  const supabase = createClient()

  // If no fixtures in DB, fetch from API
  useEffect(() => {
    if (initialFixtures.length === 0) {
      fetch(`/api/fixtures?gameweek=${gameweek}`)
        .then(r => r.json())
        .then(data => {
          if (data.fixtures) setFixtures(data.fixtures)
        })
        .finally(() => setLoading(false))
    }
  }, [gameweek, initialFixtures.length])

  const handlePick = async (team: { name: string; logo: string | null; apiId: number | null; fixtureId: number }) => {
    const pickData = {
      round_id: roundId,
      league_id: leagueId,
      user_id: userId,
      gameweek,
      team_picked: team.name,
      team_api_id: team.apiId,
      team_logo: team.logo,
      result: 'pending',
      fixture_id: team.fixtureId,
    }

    const { error } = await supabase
      .from('picks')
      .upsert(pickData, { onConflict: 'round_id,user_id' })

    if (error) throw new Error(error.message)
  }

  if (loading) {
    return (
      <div className="text-center py-12 text-slate-500">
        <div className="text-2xl mb-2">⏳</div>
        <p>Loading fixtures...</p>
      </div>
    )
  }

  return (
    <PickSelector
      fixtures={fixtures}
      usedTeamNames={usedTeams}
      currentPick={currentPick}
      onPick={handlePick}
      isLocked={isLocked}
    />
  )
}
