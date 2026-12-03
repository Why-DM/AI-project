
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabase'

export default function AdminLoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    if (loginError || !data.user) {
      setError(loginError?.message || 'Login failed.')
      setLoading(false)
      return
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc('is_admin')

    if (adminError || !isAdmin) {
      await supabase.auth.signOut()
      setError('This account is not authorised as an admin.')
      setLoading(false)
      return
    }

    router.push('/admin')
    router.refresh()
  }

  return (
    <main className="min-h-screen bg-[#101010] text-white flex items-center justify-center px-5">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-[#1b1b1b] border border-white/10 rounded-2xl p-8 space-y-6"
      >
        <div className="text-center">
          <p className="text-xs tracking-[0.4em] text-amber-400">
            WHY_DM MUSIC
          </p>
          <h1 className="text-3xl font-semibold mt-4">
            Admin Login
          </h1>
          <p className="text-sm text-white/50 mt-2">
            Sign in to manage your music library.
          </p>
        </div>

        <div>
          <label className="block text-sm mb-2">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-black border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-amber-400"
            placeholder="Admin email"
          />
        </div>

        <div>
          <label className="block text-sm mb-2">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-black border border-white/15 rounded-lg px-4 py-3 outline-none focus:border-amber-400"
            placeholder="Password"
          />
        </div>

        {error && (
          <p className="text-sm text-red-400">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold rounded-lg py-3 transition"
        >
          {loading ? 'Signing in...' : 'Enter Admin Studio'}
        </button>
      </form>
    </main>
  )
}
