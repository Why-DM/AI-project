
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MaestroCursor from '../../components/MaestroCursor'
import VinylPlayer from '../../components/players/VinylPlayer'

export default function VinylPage() {
  const router = useRouter()
  const [theme, setTheme] = useState('vintage')

  useEffect(() => {
    const savedTheme = localStorage.getItem('why-dm-theme')
    if (savedTheme) setTheme(savedTheme)
  }, [])

  return (
    <>
      <MaestroCursor theme={theme} mode="vinyl" />

      <button
        className="vinyl-home-button"
        onClick={() => router.push('/')}
      >
        ← HOME
      </button>

      <VinylPlayer theme={theme} />
    </>
  )
}
