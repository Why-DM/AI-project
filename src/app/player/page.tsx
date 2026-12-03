
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MaestroCursor from '../../components/MaestroCursor'
import StandardPlayer from '../../components/players/StandardPlayer'

export default function PlayerPage() {
  const router = useRouter()
  const [theme, setTheme] = useState('vintage')

  useEffect(() => {
    const savedTheme = localStorage.getItem('why-dm-theme')
    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  return (
    <>
      <MaestroCursor theme={theme} mode="standard" />

      <button
        className="standard-home-button"
        onClick={() => router.push('/')}
      >
        ← HOME
      </button>

      <StandardPlayer theme={theme} />
    </>
  )
}
