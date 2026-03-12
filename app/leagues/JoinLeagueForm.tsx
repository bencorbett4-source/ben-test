'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function JoinLeagueForm() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setLoading(true)
    setError(null)

    const normalised = code.trim().toUpperCase()
    router.push(`/join/${normalised}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <input
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        placeholder="e.g. AB3D5FGH"
        maxLength={8}
        className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-green-500 uppercase tracking-widest font-mono"
      />
      <button
        type="submit"
        disabled={loading || code.length < 4}
        className="bg-green-500 hover:bg-green-400 disabled:bg-slate-700 disabled:text-slate-500 text-black font-bold px-4 py-2.5 rounded-lg text-sm transition-colors"
      >
        {loading ? '...' : 'Join'}
      </button>
    </form>
  )
}
