
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import MaestroCursor from '../../components/MaestroCursor'
import {
  getSavedTheme,
  saveTheme,
  THEMES,
  type Theme,
} from '../../lib/theme'

const themes = [
  { id: 'vintage', name: 'Vintage', description: 'Warm retro colours', color: '#9b7950' },
  { id: 'modern', name: 'Modern', description: 'Minimal and clean', color: '#777777' },
  { id: 'premium', name: 'Premium', description: 'Elegant glass aesthetic', color: '#b7b7b7' },
  { id: 'industrial', name: 'Industrial', description: 'Black, white and red', color: '#e33434' },
  { id: 'fantasy', name: 'Fantasy', description: 'An enchanted archive', color: '#9874d6' },
]

export default function SettingsPage() {
  const router = useRouter()

  const [theme, setTheme] = useState<Theme>('vintage')
  const [volume, setVolume] = useState(80)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setTheme(getSavedTheme())

    const savedVolume = localStorage.getItem('why-dm-volume')

    if (savedVolume !== null) {
      const parsedVolume = Number(savedVolume)

      if (Number.isFinite(parsedVolume)) {
        setVolume(Math.max(0, Math.min(100, parsedVolume)))
      }
    }

    const handleThemeChange = (event: Event) => {
      const customEvent = event as CustomEvent<Theme>

      if (THEMES.includes(customEvent.detail)) {
        setTheme(customEvent.detail)
      }
    }

    window.addEventListener('why-dm-theme-change', handleThemeChange)

    setLoaded(true)

    return () => {
      window.removeEventListener('why-dm-theme-change', handleThemeChange)
    }
  }, [])

  function changeTheme(id: string) {
    if (!THEMES.includes(id as Theme)) return

    const nextTheme = id as Theme

    setTheme(nextTheme)
    saveTheme(nextTheme)
  }

  function changeVolume(value: number) {
    const safeValue = Math.max(0, Math.min(100, value))

    setVolume(safeValue)
    localStorage.setItem('why-dm-volume', String(safeValue))
  }

  if (!loaded) return null

  return (
    <>
      <MaestroCursor theme={theme} mode="standard" />

      <main className={`settings-room theme-${theme}`}>
        <header className="settings-header">
          <button onClick={() => router.push('/')}>
            ← HOME
          </button>

          <div>
            <span>WHY_DM MUSIC SYSTEM</span>
            <h1>SETTINGS</h1>
          </div>

          <span className="settings-version">VERSION 1.0</span>
        </header>

        <div className="settings-content">

          <section className="settings-section">
            <div className="settings-section-heading">
              <span>01 / APPEARANCE</span>
              <h2>Choose your atmosphere.</h2>
              <p>Select the visual theme used throughout your music experience.</p>
            </div>

            <div className="settings-theme-grid">
              {themes.map((item) => (
                <button
                  key={item.id}
                  className={`settings-theme-card ${theme === item.id ? 'selected' : ''}`}
                  onClick={() => changeTheme(item.id)}
                >
                  <div
                    className="settings-theme-preview"
                    style={{ background: item.color }}
                  >
                    <span>♫</span>
                  </div>

                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </div>

                  {theme === item.id && (
                    <span className="settings-check">✓</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <span>02 / AUDIO</span>
              <h2>Sound preferences.</h2>
              <p>Choose your preferred default volume.</p>
            </div>

            <div className="settings-volume-panel">
              <div>
                <strong>MASTER VOLUME</strong>
                <span>{volume}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={(event) =>
                  changeVolume(Number(event.target.value))
                }
              />

              <div className="settings-volume-labels">
                <span>QUIET</span>
                <span>MAXIMUM</span>
              </div>
            </div>
          </section>

          <section className="settings-section">
            <div className="settings-section-heading">
              <span>03 / MUSIC SYSTEM</span>
              <h2>Your music universe.</h2>
            </div>

            <div className="settings-info-grid">
              <div>
                <span>WEBSITE</span>
                <strong>WHY_DM MUSIC</strong>
              </div>

              <div>
                <span>AVAILABLE PLAYERS</span>
                <strong>05</strong>
              </div>

              <div>
                <span>MAXIMUM LIBRARY SIZE</span>
                <strong>10 SONGS</strong>
              </div>

              <div>
                <span>STORAGE SYSTEM</span>
                <strong>SUPABASE</strong>
              </div>
            </div>
          </section>

          <section className="settings-section settings-about">
            <span>04 / ABOUT</span>
            <h2>Made for the love of music.</h2>
            <p>
              WHY_DM Music is a personal music universe bringing together
              physical music nostalgia and modern digital listening.
            </p>
            <p>Designed and created by WHY_DM.</p>
          </section>

        </div>

        <footer className="settings-footer">
          WHY_DM MUSIC © 2026
          <span>YOUR MUSIC. YOUR WORLD.</span>
        </footer>
      </main>
    </>
  )
}
