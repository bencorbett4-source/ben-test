import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import AdminClient from './AdminClient'

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ created?: string }>
}) {
  const { id } = await params
  const sp = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: league } = await supabase
    .from('leagues')
    .select('*')
    .eq('id', id)
    .single()

  if (!league) notFound()
  if (league.admin_id !== user.id) redirect(`/leagues/${id}`)

  // Get all members with profiles
  const { data: members } = await supabase
    .from('league_members')
    .select('*, profiles(id, display_name, email, avatar_url)')
    .eq('league_id', id)
    .order('joined_at')

  // Get current round
  const { data: round } = await supabase
    .from('rounds')
    .select('*')
    .eq('league_id', id)
    .eq('gameweek', league.current_gameweek)
    .single()

  // Get picks for current round
  const { data: picks } = round
    ? await supabase
        .from('picks')
        .select('*, profiles(display_name, email)')
        .eq('round_id', round.id)
    : { data: [] }

  // Fetch fixtures for current gameweek from DB
  const { data: fixtures } = await supabase
    .from('fixtures')
    .select('*')
    .eq('gameweek', league.current_gameweek)
    .eq('season', '2024')
    .order('kickoff_time')

  return (
    <AdminClient
      league={league}
      members={members || []}
      round={round}
      picks={picks || []}
      fixtures={fixtures || []}
      justCreated={sp?.created === '1'}
    />
  )
}
