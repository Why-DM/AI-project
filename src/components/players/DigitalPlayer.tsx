
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMusicCollection } from '../../hooks/useMusicCollection'
import { useAudio } from '../../context/AudioContext'
import type { Song } from '../../lib/songs'

type Props = {
  theme: string
}

type AppName =
  | 'library'
  | 'player'
  | 'files'
  | 'notepad'
  | 'calculator'
  | 'games'
  | 'control'
  | 'about'

const PASSWORD = 'WHYDM1995'
const NORMAL_BOOT_DURATION = 5
const CRASH_BOOT_DURATION = 270

const apps: { id: AppName; name: string; icon: string }[] = [
  { id: 'library', name: 'Music Library', icon: '💿' },
  { id: 'player', name: 'Music Player', icon: '🎵' },
  { id: 'files', name: 'File Explorer', icon: '📁' },
  { id: 'notepad', name: 'Notepad', icon: '📝' },
  { id: 'calculator', name: 'Calculator', icon: '🧮' },
  { id: 'games', name: 'Games', icon: '🎮' },
  { id: 'control', name: 'Control Panel', icon: '⚙️' },
  { id: 'about', name: 'About', icon: '💻' },
]

export default function DigitalPlayer({ theme }: Props) {
  const router = useRouter()
  const { songs, loading, error } = useMusicCollection()

  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    currentSongUrl,
    loadSong,
    play,
    pause,
    seek,
    changeVolume,
  } = useAudio()

  const [selectedSong, setSelectedSong] = useState<Song | null>(null)

  const [systemState, setSystemState] = useState<
    'off' | 'booting' | 'login' | 'desktop' | 'crashed'
  >('off')

  const [bootSeconds, setBootSeconds] = useState(0)
  const [bootDuration, setBootDuration] = useState(NORMAL_BOOT_DURATION)
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [activeTab, setActiveTab] = useState<AppName>('library')
  const [openApp, setOpenApp] = useState<AppName | null>('library')
  const [systemError, setSystemError] = useState('')
  const [note, setNote] = useState(
    'Welcome to WHY_DM OS!\n\nRemember to save your work.'
  )
  const [calculatorValue, setCalculatorValue] = useState('0')
  const [calculatorStored, setCalculatorStored] = useState<number | null>(null)
  const [calculatorOperator, setCalculatorOperator] = useState<string | null>(null)
  const [calculatorNewNumber, setCalculatorNewNumber] = useState(false)

  useEffect(() => {
    if (songs.length > 0 && !selectedSong) {
      setSelectedSong(songs[0])
    }
  }, [songs, selectedSong])

  // Boot countdown
  useEffect(() => {
    if (systemState !== 'booting') return

    const interval = window.setInterval(() => {
      setBootSeconds((previous) => {
        if (previous <= 1) {
          window.clearInterval(interval)
          setSystemState('login')
          return 0
        }

        return previous - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [systemState])

  // First startup: 5 seconds
  function powerOn() {
    setBootDuration(NORMAL_BOOT_DURATION)
    setBootSeconds(NORMAL_BOOT_DURATION)
    setSystemState('booting')
  }

  function shutDown() {
    pause()
    setSystemState('off')
    setOpenApp(null)
    setPassword('')
    setLoginError('')
  }

  function crashSystem(message: string) {
    pause()
    setSystemError(message)
    setSystemState('crashed')
    setOpenApp(null)
  }

  // Crash restart: 4 minutes 30 seconds
  function restartSystem() {
    setSystemError('')
    setPassword('')
    setLoginError('')
    setBootDuration(CRASH_BOOT_DURATION)
    setBootSeconds(CRASH_BOOT_DURATION)
    setSystemState('booting')
  }

  function login() {
    if (password === PASSWORD) {
      setLoginError('')
      setSystemState('desktop')
      setActiveTab('library')
      setOpenApp('library')
    } else {
      setLoginError('ACCESS DENIED. INCORRECT PASSWORD.')
    }
  }

  // Fictional application errors
  function launchApp(app: AppName) {
    if (systemState !== 'desktop') return

    if (Math.random() < 0.18) {
      const errors = [
        'APPLICATION EXCEPTION 0x0000F21',
        'MEMORY ACCESS VIOLATION',
        'UNEXPECTED SYSTEM RESOURCE FAILURE',
        'APPLICATION FAILED TO RESPOND',
        'KERNEL RESOURCE CONFLICT',
        'FATAL APPLICATION ERROR 1995',
      ]

      const message = errors[Math.floor(Math.random() * errors.length)]
      crashSystem(`${app.toUpperCase()}.EXE — ${message}`)
      return
    }

    setActiveTab(app)
    setOpenApp(app)
  }

  function selectSong(song: Song) {
    setSelectedSong(song)
    loadSong(song.audioUrl)
    setActiveTab('player')
    setOpenApp('player')
  }

  function togglePlayback() {
    if (!selectedSong) return

    if (currentSongUrl !== selectedSong.audioUrl) {
      loadSong(selectedSong.audioUrl)
      window.setTimeout(() => play(), 100)
      return
    }

    if (isPlaying) pause()
    else play()
  }

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return '00:00'

    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = Math.floor(seconds % 60)

    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
  }

  function calculatorPress(value: string) {
    if (value === 'C') {
      setCalculatorValue('0')
      setCalculatorStored(null)
      setCalculatorOperator(null)
      setCalculatorNewNumber(false)
      return
    }

    if (['+', '-', '*', '/'].includes(value)) {
      setCalculatorStored(Number(calculatorValue))
      setCalculatorOperator(value)
      setCalculatorNewNumber(true)
      return
    }

    if (value === '=') {
      if (calculatorStored === null || !calculatorOperator) return

      const current = Number(calculatorValue)
      let result = current

      if (calculatorOperator === '+') result = calculatorStored + current
      if (calculatorOperator === '-') result = calculatorStored - current
      if (calculatorOperator === '*') result = calculatorStored * current
      if (calculatorOperator === '/') {
        result = current === 0 ? 0 : calculatorStored / current
      }

      setCalculatorValue(String(Number(result.toFixed(8))))
      setCalculatorStored(null)
      setCalculatorOperator(null)
      setCalculatorNewNumber(true)
      return
    }

    setCalculatorValue((previous) =>
      calculatorNewNumber || previous === '0'
        ? value
        : previous + value
    )
    setCalculatorNewNumber(false)
  }

  const bootProgress =
    ((bootDuration - bootSeconds) / bootDuration) * 100

  return (
    <main className={`digital-room theme-${theme}`}>
      <div className="digital-room-header">
        <div>
          <p>WHY_DM SYSTEMS PRESENTS</p>
          <h1>THE DIGITAL ROOM</h1>
        </div>

        <div className="digital-header-actions">
          <button
            className="digital-home-button"
            onClick={() => router.push('/')}
          >
            ← HOME
          </button>
          <span>EST. 1995</span>
        </div>
      </div>

      <section className="digital-computer">
        <div className="digital-monitor">
          <div className="digital-monitor-top">
            <span>WHY_DM CRT DISPLAY</span>
            <span>
              {systemState === 'off' ? 'POWER OFF' : 'POWER ●'}
            </span>
          </div>

          <div className="digital-screen">

            {/* PERMANENT STICKY NOTE ON MONITOR */}
            <div className="digital-monitor-sticky-note">
              <strong>📌 IMPORTANT SYSTEM NOTE</strong>
              <p>Welcome to WHY_DM OS!</p>
              <p>YOUR SYSTEM PASSWORD:</p>
              <b>{PASSWORD}</b>
              <small>DO NOT LOSE THIS NOTE</small>
            </div>

            {/* POWER OFF */}
            {systemState === 'off' && (
              <div className="digital-boot-screen">
                <div className="digital-boot-logo">WHY_DM</div>
                <p>PERSONAL COMPUTER SYSTEM 1995</p>
                <p className="digital-boot-message">SYSTEM POWERED DOWN</p>
                <button className="digital-power-button" onClick={powerOn}>
                  POWER ON
                </button>
              </div>
            )}

            {/* BOOT SEQUENCE */}
            {systemState === 'booting' && (
              <div className="digital-boot-screen">
                <div className="digital-boot-logo">WHY_DM</div>
                <p>BIOS SYSTEM INITIALIZATION</p>

                <div className="digital-boot-log">
                  <p>WHY_DM BIOS VERSION 1.995</p>
                  <p>Checking system memory ........ OK</p>
                  <p>Detecting storage devices .... OK</p>
                  <p>Initializing audio drivers ... OK</p>
                  <p>Loading operating system ..... RUNNING</p>
                  <p>Preparing desktop environment . WAIT</p>
                  <p>Starting WHY_DM OS ........... WAIT</p>
                </div>

                <div className="digital-boot-progress">
                  <span style={{ width: `${bootProgress}%` }} />
                </div>

                <p className="digital-boot-message">
                  SYSTEM INITIALIZATION: {Math.floor(bootProgress)}%
                </p>

                <h2 className="digital-countdown">
                  {Math.floor(bootSeconds / 60)}:
                  {String(bootSeconds % 60).padStart(2, '0')}
                </h2>

                <small>PLEASE WAIT. DO NOT INTERRUPT STARTUP.</small>
              </div>
            )}

            {/* PASSWORD LOGIN */}
            {systemState === 'login' && (
              <div className="digital-boot-screen digital-login-screen">
                <div className="digital-boot-logo">WHY_DM</div>
                <p>WELCOME TO WHY_DM OPERATING SYSTEM</p>

                <div className="digital-login-box">
                  <span>USER: MUSIC LOVER</span>
                  <label htmlFor="digital-password">
                    ENTER SYSTEM PASSWORD
                  </label>

                  <input
                    id="digital-password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') login()
                    }}
                    placeholder="Enter password..."
                  />

                  {loginError && (
                    <p className="digital-login-error">{loginError}</p>
                  )}

                  <button className="digital-power-button" onClick={login}>
                    LOG IN
                  </button>
                </div>

                <small>AUTHORIZED USERS ONLY</small>
              </div>
            )}

            {/* DESKTOP */}
            {systemState === 'desktop' && (
              <div className="digital-desktop">
                <div className="digital-desktop-bar">
                  <span>WHY_DM DESKTOP 1995</span>
                  <span>USER: MUSIC LOVER</span>
                </div>

                <div className="digital-desktop-workspace">
                  <div className="digital-desktop-icons">
                    {apps.map((app) => (
                      <button
                        key={app.id}
                        onClick={() => launchApp(app.id)}
                      >
                        <span>{app.icon}</span>
                        {app.name}
                      </button>
                    ))}
                  </div>

                  {openApp && (
                    <div className="digital-window">
                      <div className="digital-window-title">
                        <span>
                          {apps.find((app) => app.id === activeTab)?.name.toUpperCase()}.EXE
                        </span>
                        <button onClick={() => setOpenApp(null)}>×</button>
                      </div>

                      {/* MUSIC LIBRARY */}
                      {activeTab === 'library' && (
                        <div className="digital-library">
                          <div className="digital-library-heading">
                            <strong>YOUR MUSIC COLLECTION</strong>
                            <span>{songs.length} TRACKS</span>
                          </div>

                          {loading ? (
                            <p>Loading music library...</p>
                          ) : error ? (
                            <p>Library error: {error}</p>
                          ) : songs.length === 0 ? (
                            <div className="digital-empty">
                              <span>💿</span>
                              <strong>NO MUSIC FOUND</strong>
                              <p>
                                Your collection will appear here after you
                                upload your songs.
                              </p>
                            </div>
                          ) : (
                            <div className="digital-song-list">
                              {songs.map((song) => (
                                <button
                                  key={song.id}
                                  className={
                                    selectedSong?.id === song.id ? 'active' : ''
                                  }
                                  onClick={() => selectSong(song)}
                                >
                                  <span className="digital-song-art">
                                    {song.artworkUrl ? (
                                      <img src={song.artworkUrl} alt="" />
                                    ) : '♫'}
                                  </span>

                                  <span className="digital-song-info">
                                    <strong>{song.title}</strong>
                                    <small>
                                      {song.artist || 'Unknown artist'}
                                    </small>
                                  </span>

                                  <span>▶</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* MUSIC PLAYER */}
                      {activeTab === 'player' && (
                        <div className="digital-player-window">
                          <div className="digital-album-art">
                            {selectedSong?.artworkUrl ? (
                              <img
                                src={selectedSong.artworkUrl}
                                alt={selectedSong.title}
                              />
                            ) : <span>♫</span>}
                          </div>

                          <div className="digital-track-info">
                            <strong>
                              {selectedSong?.title || 'No track selected'}
                            </strong>
                            <small>
                              {selectedSong?.artist || 'Choose a song from the library'}
                            </small>
                          </div>

                          <div className="digital-equalizer">
                            {Array.from({ length: 24 }).map((_, index) => (
                              <span
                                key={index}
                                className={isPlaying ? 'moving' : ''}
                                style={{
                                  height: `${12 + ((index * 17) % 48)}px`,
                                }}
                              />
                            ))}
                          </div>

                          <div className="digital-progress">
                            <span>{formatTime(currentTime)}</span>
                            <input
                              type="range"
                              min={0}
                              max={duration || 100}
                              value={Math.min(currentTime, duration || 100)}
                              onChange={(event) =>
                                seek(Number(event.target.value))
                              }
                            />
                            <span>{formatTime(duration)}</span>
                          </div>

                          <div className="digital-controls">
                            <button onClick={() => seek(0)}>|◀</button>

                            <button
                              className="digital-main-play"
                              onClick={togglePlayback}
                              disabled={!selectedSong}
                            >
                              {isPlaying ? 'Ⅱ' : '▶'}
                            </button>

                            <button
                              onClick={() => {
                                if (!selectedSong || songs.length === 0) return

                                const index = songs.findIndex(
                                  (song) => song.id === selectedSong.id
                                )

                                const next = songs[(index + 1) % songs.length]
                                selectSong(next)
                                window.setTimeout(() => play(), 150)
                              }}
                            >
                              ▶|
                            </button>
                          </div>

                          <div className="digital-volume">
                            <span>VOLUME</span>
                            <input
                              type="range"
                              min={0}
                              max={1}
                              step={0.01}
                              value={volume}
                              onChange={(event) =>
                                changeVolume(Number(event.target.value))
                              }
                            />
                          </div>
                        </div>
                      )}

                      {/* FILE EXPLORER */}
                      {activeTab === 'files' && (
                        <div className="digital-app-content">
                          <h3>📁 MY COMPUTER</h3>
                          <div className="digital-file-row">💾 C:\ WHY_DM_SYSTEM</div>
                          <div className="digital-file-row">📁 PROGRAM FILES</div>
                          <div className="digital-file-row">📁 MUSIC COLLECTION</div>
                          <div className="digital-file-row">📁 DOCUMENTS</div>
                          <div className="digital-file-row">📁 SYSTEM FILES</div>
                          <p className="digital-app-caption">
                            5 ITEMS — LOCAL SIMULATED DRIVE
                          </p>
                        </div>
                      )}

                      {/* NOTEPAD */}
                      {activeTab === 'notepad' && (
                        <div className="digital-app-content">
                          <h3>📝 UNTITLED.TXT</h3>
                          <textarea
                            className="digital-notepad"
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                          />
                          <small>Changes remain while this page is open.</small>
                        </div>
                      )}

                      {/* CALCULATOR */}
                      {activeTab === 'calculator' && (
                        <div className="digital-app-content">
                          <h3>🧮 CALCULATOR</h3>

                          <div className="digital-calculator">
                            <div className="digital-calculator-display">
                              {calculatorValue}
                            </div>

                            <div className="digital-calculator-grid">
                              {[
                                '7', '8', '9', '/',
                                '4', '5', '6', '*',
                                '1', '2', '3', '-',
                                'C', '0', '=', '+',
                              ].map((key) => (
                                <button
                                  key={key}
                                  onClick={() => calculatorPress(key)}
                                >
                                  {key}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      {/* GAMES */}
                      {activeTab === 'games' && (
                        <div className="digital-app-content">
                          <h3>🎮 GAME COLLECTION</h3>

                          <div className="digital-game-card">
                            <span>🃏</span>
                            <strong>Solitaire</strong>
                            <small>Coming soon</small>
                          </div>

                          <div className="digital-game-card">
                            <span>🐍</span>
                            <strong>Snake</strong>
                            <small>Coming soon</small>
                          </div>

                          <div className="digital-game-card">
                            <span>💣</span>
                            <strong>Minesweeper</strong>
                            <small>Coming soon</small>
                          </div>
                        </div>
                      )}

                      {/* CONTROL PANEL */}
                      {activeTab === 'control' && (
                        <div className="digital-app-content">
                          <h3>⚙️ CONTROL PANEL</h3>
                          <div className="digital-file-row">
                            DISPLAY SETTINGS — CRT MODE
                          </div>
                          <div className="digital-file-row">
                            SOUND SETTINGS — {Math.round(volume * 100)}%
                          </div>
                          <div className="digital-file-row">
                            SYSTEM THEME — {theme.toUpperCase()}
                          </div>
                          <div className="digital-file-row">
                            OPERATING SYSTEM — WHY_DM OS 1.995
                          </div>

                          <button
                            className="digital-power-button"
                            onClick={shutDown}
                          >
                            SHUT DOWN SYSTEM
                          </button>
                        </div>
                      )}

                      {/* ABOUT */}
                      {activeTab === 'about' && (
                        <div className="digital-about">
                          <div>♫</div>
                          <h2>WHY_DM MUSIC</h2>
                          <p>YOUR PERSONAL MUSIC UNIVERSE</p>
                          <p>Version 1.0 — Established 1995</p>
                          <p>A little nostalgia. A lot of music.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="digital-taskbar">
                  <button onClick={() => setOpenApp(null)}>◈ START</button>
                  <span>WHY_DM OPERATING SYSTEM</span>
                  <span>♫ {isPlaying ? 'PLAYING' : 'READY'}</span>
                </div>
              </div>
            )}

            {/* SYSTEM CRASH */}
            {systemState === 'crashed' && (
              <div className="digital-crash-screen">
                <h1>:(</h1>
                <h2>A SYSTEM ERROR HAS OCCURRED</h2>
                <p>{systemError}</p>
                <p>WHY_DM OS HAS STOPPED RESPONDING.</p>
                <p>ALL APPLICATIONS HAVE BEEN CLOSED.</p>
                <p>SYSTEM RESTART REQUIRED.</p>

                <button onClick={restartSystem}>
                  RESTART COMPUTER
                </button>

                <small>
                  THE NEXT STARTUP WILL TAKE 4 MINUTES 30 SECONDS.
                </small>
              </div>
            )}
          </div>

          <div className="digital-monitor-bottom">
            <span>WHY_DM</span>
            <div className="digital-monitor-buttons">
              <i /><i /><i />
            </div>
            <span>CRT 1995</span>
          </div>
        </div>

        <div className="digital-computer-base">
          <div className="digital-keyboard">
            <div className="digital-keyboard-brand">WHY_DM KEYBOARD</div>

            {Array.from({ length: 4 }).map((_, row) => (
              <div className="digital-key-row" key={row}>
                {Array.from({
                  length: row === 3 ? 12 : 14,
                }).map((_, key) => (
                  <span key={key} />
                ))}
              </div>
            ))}
          </div>

          <div className="digital-mouse">
            <span />
          </div>
        </div>
      </section>

      <div className="digital-bottom-bar">
        <span>WHY_DM PERSONAL COMPUTER</span>
        <span>MADE FOR THE LOVE OF MUSIC.</span>
      </div>
    </main>
  )
}
