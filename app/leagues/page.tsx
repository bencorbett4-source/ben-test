import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import JoinLeagueForm from './JoinLeagueForm'

export default async function LeaguesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Leagues</h1>
        <p className="text-slate-400 text-sm mt-1">Join an existing league or create your own</p>
      </div>

      {/* Join with code */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-1">Join a League</h2>
        <p className="text-slate-400 text-sm mb-4">Enter the 8-character invite code your admin shared with you</p>
        <JoinLeagueForm />
      </div>

      {/* Create league */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
        <h2 className="text-white font-bold mb-1">Create a League</h2>
        <p className="text-slate-400 text-sm mb-4">Set up your own Last Man Standing league and invite friends</p>
        <Link
          href="/leagues/create"
          className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-bold px-5 py-2.5 rounded-lg text-sm transition-colors"
        >
          <span>+</span>
          <span>Create League</span>
        </Link>
      </div>
    </div>
  )
}
