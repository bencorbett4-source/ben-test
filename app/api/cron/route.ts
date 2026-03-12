import { createAdminClient } from '@/lib/supabase/admin'
import { fetchFixturesByGameweek } from '@/lib/football-api'
import { sendPickReminderEmail } from '@/lib/email'
import { NextResponse } from 'next/server'

// This route can be called by a cron job (e.g. Vercel Cron) to:
// 1. Update fixture data
// 2. Send pick reminder emails
// 3. Lock rounds when first game kicks off

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const admin = createAdminClient()

  // Get all active leagues
  const { data: activeLeagues } = await admin
    .from('leagues')
    .select('id, name, current_gameweek')
    .eq('status', 'active')

  if (!activeLeagues?.length) return NextResponse.json({ ok: true, leagues: 0 })

  const now = new Date()
  let updated = 0

  for (const league of activeLeagues) {
    const gameweek = league.current_gameweek

    // Fetch/update fixtures
    try {
      const fixtures = await fetchFixturesByGameweek(gameweek)
      for (const fixture of fixtures) {
        await admin.from('fixtures').upsert(fixture, { onConflict: 'api_fixture_id' })
      }

      // Lock round if first game has kicked off
      const firstKickoff = fixtures.reduce((earliest, f) => {
        const d = new Date(f.kickoff_time)
        return d < earliest ? d : earliest
      }, new Date('2099-01-01'))

      if (firstKickoff <= now) {
        await admin
          .from('rounds')
          .update({ status: 'locked' })
          .eq('league_id', league.id)
          .eq('gameweek', gameweek)
          .eq('status', 'open')
      }

      // Send reminder emails 24h before first kickoff
      const reminderTime = new Date(firstKickoff.getTime() - 24 * 60 * 60 * 1000)
      const reminderWindow = new Date(now.getTime() + 60 * 60 * 1000) // within 1 hour window

      if (now >= reminderTime && now <= reminderWindow) {
        // Get active members who haven't picked yet
        const { data: round } = await admin
          .from('rounds')
          .select('id')
          .eq('league_id', league.id)
          .eq('gameweek', gameweek)
          .single()

        if (round) {
          const { data: activeMembers } = await admin
            .from('league_members')
            .select('user_id, profiles(display_name, email)')
            .eq('league_id', league.id)
            .eq('status', 'active')

          const { data: existingPicks } = await admin
            .from('picks')
            .select('user_id')
            .eq('round_id', round.id)

          const pickedIds = new Set((existingPicks || []).map(p => p.user_id))

          for (const member of activeMembers || []) {
            if (!pickedIds.has(member.user_id)) {
              const profile = (member as any).profiles
              if (profile?.email) {
                try {
                  await sendPickReminderEmail(
                    profile.email,
                    profile.display_name || 'Player',
                    league.name,
                    league.id,
                    gameweek,
                    firstKickoff.toISOString()
                  )
                } catch (e) {
                  console.error('Reminder email failed:', e)
                }
              }
            }
          }
        }
      }

      updated++
    } catch (e) {
      console.error(`Failed to update GW${gameweek} for league ${league.id}:`, e)
    }
  }

  return NextResponse.json({ ok: true, leagues_updated: updated })
}
