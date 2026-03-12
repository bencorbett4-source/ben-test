import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import CreateLeagueForm from './CreateLeagueForm'

export default async function CreateLeaguePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-white">Create a League</h1>
        <p className="text-slate-400 text-sm mt-1">Set up your Last Man Standing league</p>
      </div>
      <CreateLeagueForm userId={user.id} />
    </div>
  )
}
