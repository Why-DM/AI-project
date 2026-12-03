
'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import MaestroCursor from '../../components/MaestroCursor'
import CassettePlayer from '../../components/players/CassettePlayer'

export default function CassettePage() {
  const [theme, setTheme] = useState('vintage')

  useEffect(() => {
    const savedTheme = localStorage.getItem('why-dm-theme')

    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  return (
    <main className={`music-app theme-${theme}`}>
      <MaestroCursor theme={theme} mode="cassette" />

      <header className="topbar">
        <Link href="/" className="brand">
          <span className="brand-icon">♫</span>
          <div>
            <h1>WHY_DM MUSIC</h1>
            <p>RETURN TO MUSIC UNIVERSE</p>
          </div>
        </Link>

        <Link href="/" className="settings-button">
          ← Back to Home
        </Link>
      </header>

      <section className="welcome">
        <p className="eyebrow">PLAYER 01 / ANALOG EXPERIENCE</p>
        <h2>The Cassette Room.</h2>
        <p>A little mechanical magic. Just press play.</p>
      </section>

      <CassettePlayer theme={theme} />
    </main>
  )
}
