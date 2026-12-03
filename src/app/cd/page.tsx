
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import MaestroCursor from '../../components/MaestroCursor'
import CDPlayer from '../../components/players/CDPlayer'

export default function CDPage() {
  const [theme, setTheme] = useState('vintage')

  useEffect(() => {
    const savedTheme = localStorage.getItem('why-dm-theme')

    if (
      savedTheme &&
      ['vintage', 'modern', 'premium', 'industrial', 'fantasy'].includes(savedTheme)
    ) {
      setTheme(savedTheme)
    }
  }, [])

  return (
    <main className={`music-app theme-${theme}`}>
      <MaestroCursor theme={theme} mode="cd" />

      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-icon">♫</span>
          <div>
            <h1>WHY_DM MUSIC</h1>
            <p>THE COMPACT DISC EXPERIENCE</p>
          </div>
        </Link>

        <Link href="/" className="settings-button">
          ← Back to Home
        </Link>
      </header>

      <CDPlayer theme={theme} />
    </main>
  )
}
