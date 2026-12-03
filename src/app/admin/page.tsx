
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [songCount, setSongCount] = useState(0)
  const [adminEmail, setAdminEmail] = useState('')

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.replace('/admin/login')
        return
      }

      const { data: isAdmin, error } =
        await supabase.rpc('is_admin')

      if (error || !isAdmin) {
        await supabase.auth.signOut()
        router.replace('/admin/login')
        return
      }

      setAdminEmail(user.email ?? '')

      const { count } = await supabase
        .from('songs')
        .select('*', { count: 'exact', head: true })

      setSongCount(count ?? 0)
      setLoading(false)
    }

    checkAdmin()
  }, [router])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.replace('/admin/login')
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#101010] text-white flex items-center justify-center">
        Loading Admin Studio...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#101010] text-white p-6 md:p-12">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-12">
        <div>
          <p className="text-xs tracking-[0.4em] text-amber-400">
            WHY_DM MUSIC
          </p>
          <h1 className="text-4xl font-semibold mt-3">
            Admin Studio
          </h1>
          <p className="text-sm text-white/50 mt-2">
            Welcome, {adminEmail}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="border border-white/20 rounded-lg px-5 py-3 hover:bg-white/10"
        >
          Sign Out
        </button>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <div className="bg-[#1b1b1b] border border-white/10 rounded-2xl p-7">
          <p className="text-white/50 text-sm">Songs in library</p>
          <p className="text-5xl font-semibold mt-3">{songCount}</p>
          <p className="text-xs text-white/40 mt-3">Maximum capacity: 10 songs</p>
        </div>

        <div className="bg-[#1b1b1b] border border-white/10 rounded-2xl p-7">
          <p className="text-white/50 text-sm">Library status</p>
          <p className="text-2xl font-semibold mt-4">
            {songCount >= 10 ? 'Library Full' : 'Ready for Music'}
          </p>
          <p className="text-xs text-white/40 mt-3">
            Manage your collection from this dashboard.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Link
          href="/admin/upload"
          className="bg-amber-500 text-black rounded-2xl p-7 hover:bg-amber-400 transition"
        >
          <p className="text-3xl">＋</p>
          <h2 className="text-2xl font-semibold mt-4">Upload Music</h2>
          <p className="text-sm mt-2 opacity-70">
            Add songs and album artwork to your library.
          </p>
        </Link>

        <Link
          href="/"
          className="bg-[#1b1b1b] border border-white/10 rounded-2xl p-7 hover:bg-[#252525] transition"
        >
          <p className="text-3xl">♫</p>
          <h2 className="text-2xl font-semibold mt-4">Visit Website</h2>
          <p className="text-sm text-white/50 mt-2">
            Return to the WHY_DM MUSIC experience.
          </p>
        </Link>
      </section>
    </main>
  )
}
