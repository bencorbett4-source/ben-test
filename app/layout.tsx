import type { Metadata, Viewport } from 'next'
import './globals.css'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Last Man Standing — Premier League Predictor',
  description: 'Pick one Premier League team to win each week. Survive the round or you\'re out!',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: '#020817',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-[#020817]">
        <Navbar user={user} />
        <main className="max-w-6xl mx-auto px-4 py-6">
          {children}
        </main>
      </body>
    </html>
  )
}
