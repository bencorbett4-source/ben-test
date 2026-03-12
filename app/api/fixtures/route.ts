import { createAdminClient } from '@/lib/supabase/admin'
import { fetchFixturesByGameweek } from '@/lib/football-api'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const gameweek = parseInt(searchParams.get('gameweek') || '1')

  const supabase = createAdminClient()

  // Try to get from DB first
  const { data: existing } = await supabase
    .from('fixtures')
    .select('*')
    .eq('gameweek', gameweek)
    .eq('season', '2024')

  if (existing && existing.length > 0) {
    // Refresh if any are not finished
    const hasUnfinished = existing.some(f => f.status !== 'FT' && f.status !== 'CANC' && f.status !== 'PSP')
    if (!hasUnfinished) {
      return NextResponse.json({ fixtures: existing })
    }
  }

  // Fetch from API
  try {
    const fixtures = await fetchFixturesByGameweek(gameweek)

    // Upsert into DB
    for (const fixture of fixtures) {
      await supabase
        .from('fixtures')
        .upsert(fixture, { onConflict: 'api_fixture_id' })
    }

    const { data: updated } = await supabase
      .from('fixtures')
      .select('*')
      .eq('gameweek', gameweek)
      .eq('season', '2024')
      .order('kickoff_time')

    return NextResponse.json({ fixtures: updated || fixtures })
  } catch (err) {
    // Return cached data if API fails
    if (existing && existing.length > 0) {
      return NextResponse.json({ fixtures: existing })
    }
    return NextResponse.json({ error: 'Failed to fetch fixtures' }, { status: 500 })
  }
}
