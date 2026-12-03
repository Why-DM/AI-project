
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MusicLibrary from '../components/MusicLibrary'
import MaestroCursor from '../components/MaestroCursor'
import {
  getSavedTheme,
  saveTheme,
  THEMES,
  type Theme,
} from '../lib/theme'

const themes = [
  { id: 'vintage', name: 'Vintage', description: 'Warm retro colours', color: '#9b7950' },
  { id: 'modern', name: 'Modern', description: 'Minimal and clean', color: '#777777' },
  { id: 'premium', name: 'Premium', description: 'Elegant glass aesthetic', color: '#b7b7b7' },
  { id: 'industrial', name: 'Industrial', description: 'Black, white and red', color: '#e33434' },
  { id: 'fantasy', name: 'Fantasy', description: 'An enchanted archive', color: '#9874d6' },
]

const modes = [
  { id: 'cassette', name: 'Cassette', description: 'Retro tape deck', icon: '▣' },
  { id: 'cd', name: 'CD Player', description: 'Disc and Walkman', icon: '◉' },
  { id: 'digital', name: 'Digital', description: '1990s computer', icon: '▤' },
  { id: 'vinyl', name: 'Vinyl', description: 'Gramophone experience', icon: '◎' },
  { id: 'standard', name: 'Standard', description: 'Modern music player', icon: '♫' },
]

const playerRoutes: Record<string, string> = {
  cassette: '/cassette',
  cd: '/cd',
  digital: '/digital',
  vinyl: '/vinyl',
  standard: '/player',
}

export default function Home() {
  const router = useRouter()

  const [theme, setTheme] = useState<Theme>('vintage')
  const [mode, setMode] = useState('standard')

  useEffect(() => {
    setTheme(getSavedTheme())

    const handleThemeChange = (event: Event) => {
      const customEvent = event as CustomEvent<Theme>

      if (THEMES.includes(customEvent.detail)) {
        setTheme(customEvent.detail)
      }
    }

    window.addEventListener('why-dm-theme-change', handleThemeChange)

    return () => {
      window.removeEventListener('why-dm-theme-change', handleThemeChange)
    }
  }, [])

  const selectedTheme = themes.find((item) => item.id === theme) ?? themes[0]

  function selectTheme(themeId: string) {
    if (!THEMES.includes(themeId as Theme)) return

    const nextTheme = themeId as Theme

    setTheme(nextTheme)
    saveTheme(nextTheme)
  }

  function selectPlayer(modeId: string) {
    setMode(modeId)

    const route = playerRoutes[modeId]

    if (route) {
      router.push(route)
    }
  }

  return (
    <main
      className={`music-app theme-${theme}`}
      style={{ '--accent': selectedTheme.color } as React.CSSProperties}
    >
      <MaestroCursor theme={theme} mode={mode} />

      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">♫</span>
          <div>
            <h1>WHY_DM MUSIC</h1>
            <p>YOUR PERSONAL MUSIC UNIVERSE</p>
          </div>
        </div>

        <div className="top-actions">
          <span className="status">● SYSTEM ONLINE</span>
          <button
            className="settings-button"
            onClick={() => router.push('/settings')}
          >
            ⚙ Settings
          </button>
        </div>
      </header>

      <section className="welcome">
        <p className="eyebrow">WELCOME TO YOUR MUSIC COLLECTION</p>
        <h2>Music, your way.</h2>
        <p>Choose an experience. Choose an atmosphere. Press play.</p>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">01 / APPEARANCE</p>
            <h2>Choose your theme</h2>
          </div>
          <span className="count">05 THEMES</span>
        </div>

        <div className="theme-grid">
          {themes.map((item) => (
            <button
              key={item.id}
              className={`theme-card ${theme === item.id ? 'selected' : ''}`}
              onClick={() => selectTheme(item.id)}
              style={{ '--card-accent': item.color } as React.CSSProperties}
            >
              <span className="theme-dot" />
              <strong>{item.name}</strong>
              <small>{item.description}</small>

              {theme === item.id && (
                <span className="selected-label">SELECTED ✓</span>
              )}
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">02 / EXPERIENCE</p>
            <h2>Choose your player</h2>
          </div>
          <span className="count">05 MODES</span>
        </div>

        <div className="mode-grid">
          {modes.map((item) => (
            <button
              key={item.id}
              className={`mode-card ${mode === item.id ? 'selected' : ''}`}
              onClick={() => selectPlayer(item.id)}
            >
              <span className="mode-icon">{item.icon}</span>
              <strong>{item.name}</strong>
              <small>{item.description}</small>

              {mode === item.id && (
                <span className="selected-label">SELECTED ✓</span>
              )}
            </button>
          ))}
        </div>
      </section>

      <section className="preview">
        <div>
          <p className="eyebrow">YOUR CURRENT EXPERIENCE</p>
          <h2>{modes.find((item) => item.id === mode)?.name}</h2>
          <p>Theme: {selectedTheme.name}</p>
        </div>

        <div className="preview-disc">♫</div>
      </section>

      <MusicLibrary />

      <footer>
        <span>WHY_DM MUSIC © 2026</span>
        <span>MADE FOR THE LOVE OF MUSIC AND FOR MARKS.</span>
      </footer>
    </main>
  )
}
