import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import SignInButton from './SignInButton'

export default async function LandingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirect?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  const params = await searchParams
  const error = params?.error

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 py-12">
      {/* Hero */}
      <div className="text-center max-w-lg mx-auto mb-12">
        <div className="text-6xl mb-6">⚽</div>
        <h1 className="text-4xl sm:text-5xl font-black text-white mb-4 leading-tight">
          Last Man
          <span className="text-green-400"> Standing</span>
        </h1>
        <p className="text-slate-400 text-lg leading-relaxed mb-2">
          Pick one Premier League team to win each week.
          Win and you survive. Lose or draw and you&apos;re out.
        </p>
        <p className="text-slate-500 text-sm">
          The last player standing wins the pot. 🏆
        </p>
      </div>

      {/* How it works */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mb-12 w-full">
        {[
          { icon: '📋', title: 'Join a League', desc: 'Get an invite code from a friend or create your own league' },
          { icon: '🎯', title: 'Pick a Team', desc: 'Choose one PL team to win each gameweek. Each team once per season!' },
          { icon: '🏆', title: 'Last One Wins', desc: 'Survive rounds until you\'re the last player standing' },
        ].map(step => (
          <div key={step.title} className="bg-slate-800 rounded-xl p-4 border border-slate-700 text-center">
            <div className="text-2xl mb-2">{step.icon}</div>
            <h3 className="text-white font-bold text-sm mb-1">{step.title}</h3>
            <p className="text-slate-400 text-xs leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Sign in */}
      <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 w-full max-w-sm text-center">
        <h2 className="text-white font-bold text-xl mb-2">Get Started</h2>
        <p className="text-slate-400 text-sm mb-6">Sign in with your Google account to play</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-2 mb-4">
            <p className="text-red-400 text-sm">Sign in failed. Please try again.</p>
          </div>
        )}

        <SignInButton redirectTo={params?.redirect} />

        <p className="text-slate-600 text-xs mt-4">
          Free to play. No payment required.
        </p>
      </div>
    </div>
  )
}
