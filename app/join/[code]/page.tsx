import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import JoinClient from './JoinClient'

export default async function JoinPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/?redirect=/join/${code}`)
  }

  // Find the league
  const { data: league } = await supabase
    .from('leagues')
    .select('*')
    .eq('invite_code', code.toUpperCase())
    .single()

  if (!league) {
    return (
      <div className="max-w-sm mx-auto text-center py-16">
        <div className="text-4xl mb-4">🔍</div>
        <h1 className="text-xl font-bold text-white mb-2">League Not Found</h1>
        <p className="text-slate-400 text-sm mb-4">The invite code <strong className="font-mono">{code}</strong> doesn&apos;t match any league.</p>
        <a href="/leagues" className="text-green-400 text-sm hover:text-green-300">← Try another code</a>
      </div>
    )
  }

  // Check if already a member
  const { data: existingMembership } = await supabase
    .from('league_members')
    .select('*')
    .eq('league_id', league.id)
    .eq('user_id', user.id)
    .maybeSingle()

  if (existingMembership) {
    redirect(`/leagues/${league.id}`)
  }

  // Get member count
  const { count: memberCount } = await supabase
    .from('league_members')
    .select('*', { count: 'exact', head: true })
    .eq('league_id', league.id)

  return (
    <div className="max-w-sm mx-auto py-12">
      <JoinClient
        league={league}
        userId={user.id}
        memberCount={memberCount || 0}
      />
    </div>
  )
}
