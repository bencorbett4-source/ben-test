import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { fetchFixturesByGameweek, getTeamResult } from '@/lib/football-api'
import { sendResultEmail } from '@/lib/email'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { league_id } = await request.json()
  if (!league_id) return NextResponse.json({ error: 'league_id required' }, { status: 400 })

  const admin = createAdminClient()

  // Verify user is league admin
  const { data: league } = await admin
    .from('leagues')
    .select('*')
    .eq('id', league_id)
    .single()

  if (!league) return NextResponse.json({ error: 'League not found' }, { status: 404 })
  if (league.admin_id !== user.id) return NextResponse.json({ error: 'Not league admin' }, { status: 403 })

  const gameweek = league.current_gameweek

  // Get the round
  const { data: round } = await admin
    .from('rounds')
    .select('*')
    .eq('league_id', league_id)
    .eq('gameweek', gameweek)
    .single()

  if (!round) return NextResponse.json({ error: 'Round not found' }, { status: 404 })
  if (round.status === 'completed') return NextResponse.json({ error: 'Round already processed' }, { status: 400 })

  // Fetch latest fixtures
  let fixtures: Array<{ home_team_name: string; away_team_name: string; home_score: number | null; away_score: number | null; status: string }>
  try {
    fixtures = await fetchFixturesByGameweek(gameweek)
  } catch {
    // Fall back to DB fixtures
    const { data: dbFixtures } = await admin
      .from('fixtures')
      .select('*')
      .eq('gameweek', gameweek)
    fixtures = dbFixtures || []
  }

  const allFinished = fixtures.every(f => f.status === 'FT' || f.status === 'CANC' || f.status === 'PSP')
  if (!allFinished) {
    return NextResponse.json({ error: 'Not all fixtures are finished yet', fixtures_status: fixtures.map(f => ({ home: f.home_team_name, away: f.away_team_name, status: f.status })) }, { status: 400 })
  }

  // Get all picks for this round
  const { data: picks } = await admin
    .from('picks')
    .select('*, profiles(display_name, email)')
    .eq('round_id', round.id)
    .eq('result', 'pending')

  if (!picks) return NextResponse.json({ error: 'No picks found' }, { status: 404 })

  // Get active members who haven't picked
  const { data: activeMembers } = await admin
    .from('league_members')
    .select('user_id')
    .eq('league_id', league_id)
    .eq('status', 'active')

  const pickedUserIds = new Set(picks.map(p => p.user_id))
  const noPickers = (activeMembers || []).filter(m => !pickedUserIds.has(m.user_id))

  // Process picks
  let survivedCount = 0
  let eliminatedCount = 0
  const results: { user_id: string; result: string }[] = []

  for (const pick of picks) {
    const result = getTeamResult(fixtures, pick.team_picked)
    const pickResult = result === 'win' ? 'survived' : 'eliminated'

    await admin
      .from('picks')
      .update({ result: pickResult, updated_at: new Date().toISOString() })
      .eq('id', pick.id)

    results.push({ user_id: pick.user_id, result: pickResult })

    if (pickResult === 'eliminated') {
      await admin
        .from('league_members')
        .update({ status: 'eliminated', eliminated_round: gameweek })
        .eq('league_id', league_id)
        .eq('user_id', pick.user_id)
      eliminatedCount++
    } else {
      survivedCount++
    }

    // Add to used teams
    if (pick.team_api_id) {
      await admin.from('used_teams').upsert({
        league_id,
        user_id: pick.user_id,
        team_api_id: pick.team_api_id,
        team_name: pick.team_picked,
        season_number: league.season_number,
      }, { onConflict: 'league_id,user_id,team_api_id,season_number' })
    }

    // Send result email
    try {
      const profile = (pick as any).profiles
      if (profile?.email) {
        const surviving = picks.filter(p => {
          const r = getTeamResult(fixtures, p.team_picked)
          return r === 'win'
        }).length
        await sendResultEmail(
          profile.email,
          profile.display_name || 'Player',
          league.name,
          league_id,
          gameweek,
          pick.team_picked,
          pickResult === 'survived',
          surviving
        )
      }
    } catch (emailErr) {
      console.error('Email failed:', emailErr)
    }
  }

  // Eliminate no-pickers
  for (const m of noPickers) {
    await admin
      .from('league_members')
      .update({ status: 'eliminated', eliminated_round: gameweek })
      .eq('league_id', league_id)
      .eq('user_id', m.user_id)
    eliminatedCount++
    results.push({ user_id: m.user_id, result: 'no_pick' })
  }

  // Mark round as completed
  await admin
    .from('rounds')
    .update({ status: 'completed' })
    .eq('id', round.id)

  // Check remaining active members
  const { data: remaining } = await admin
    .from('league_members')
    .select('user_id')
    .eq('league_id', league_id)
    .eq('status', 'active')

  const remainingCount = remaining?.length || 0

  // Handle all-out scenario based on elimination_mode
  if (remainingCount === 0) {
    if (league.elimination_mode === 'rollover') {
      // Rollover: reinstate all players, double prize pot, increment season_number
      await admin
        .from('league_members')
        .update({ status: 'active', eliminated_round: null })
        .eq('league_id', league_id)
      await admin
        .from('leagues')
        .update({
          prize_pot: (league.prize_pot || 0) * 2,
          season_number: (league.season_number || 1) + 1,
        })
        .eq('id', league_id)
    } else if (league.elimination_mode === 'split_pot') {
      // Mark everyone remaining as winner
      const allPreviousRound = results.filter(r => r.result !== 'no_pick').map(r => r.user_id)
      const lastSurvivors = picks.filter(p => {
        const r = getTeamResult(fixtures, p.team_picked)
        return r === 'win'
      }).map(p => p.user_id)
      if (lastSurvivors.length > 0) {
        for (const uid of lastSurvivors) {
          await admin.from('league_members').update({ status: 'winner' }).eq('league_id', league_id).eq('user_id', uid)
        }
      }
      await admin.from('leagues').update({ status: 'completed' }).eq('id', league_id)
    }
  } else if (remainingCount === 1) {
    // Single winner
    await admin
      .from('league_members')
      .update({ status: 'winner' })
      .eq('league_id', league_id)
      .eq('status', 'active')
    await admin.from('leagues').update({ status: 'completed' }).eq('id', league_id)
  } else {
    // Advance to next gameweek
    const nextGameweek = gameweek + 1
    await admin
      .from('leagues')
      .update({ current_gameweek: nextGameweek })
      .eq('id', league_id)

    // Create next round
    await admin.from('rounds').upsert({
      league_id,
      gameweek: nextGameweek,
      status: 'open',
    }, { onConflict: 'league_id,gameweek' })
  }

  return NextResponse.json({
    success: true,
    survived: survivedCount,
    eliminated: eliminatedCount,
    no_pickers: noPickers.length,
    remaining: remainingCount,
    results,
  })
}
