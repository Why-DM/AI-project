
'use client'

import { useState } from 'react'
import { useAudio } from '../../context/AudioContext'
import { useMusicCollection } from '../../hooks/useMusicCollection'
import type { Song } from '../../lib/songs'

type Props = { theme: string }
type Stage = 'shelf' | 'removed' | 'cleaned' | 'inserted'

export default function CDPlayer({ theme }: Props) {
  const { songs, loading, error } = useMusicCollection()
  const { isPlaying, currentTime, duration, loadSong, play, pause, seek } = useAudio()

  const [selectedSong, setSelectedSong] = useState<Song | null>(null)
  const [stage, setStage] = useState<Stage>('shelf')
  const [lidOpen, setLidOpen] = useState(true)

  function selectCD(song: Song) {
    pause()
    setSelectedSong(song)
    setStage('shelf')
    setLidOpen(true)
  }

  function removeCD() {
    if (selectedSong) setStage('removed')
  }

  function cleanCD() {
    setStage('cleaned')
  }

  function insertCD() {
    if (!selectedSong || stage !== 'cleaned') return
    loadSong(selectedSong.audioUrl)
    setStage('inserted')
    setLidOpen(true)
  }

  function closeLid() {
    setLidOpen(false)
  }

  function ejectCD() {
    pause()
    setLidOpen(true)
    setStage('cleaned')
  }

  function togglePlayback() {
    if (stage !== 'inserted' || lidOpen) return
    if (isPlaying) pause()
    else play()
  }

  const progress = duration ? (currentTime / duration) * 100 : 0

  return (
    <main className={`cd-room cd-${theme}`}>
      <header className="cd-heading">
        <p>WHY_DM MUSIC ARCHIVE / PLAYER 02</p>
        <h1>The Discman Room</h1>
        <span>PORTABLE COMPACT DISC EXPERIENCE</span>
      </header>

      <section className="cd-library">
        <div className="cd-library-heading">
          <div>
            <small>THE ARCHIVE</small>
            <h2>YOUR CD COLLECTION</h2>
          </div>
          <span>{songs.length} DISCS</span>
        </div>

        {loading && <p>Loading collection...</p>}
        {error && <p className="cd-error">{error}</p>}

        {!loading && !error && songs.length === 0 && (
          <div className="cd-empty">
            <span>◎</span>
            <h3>Your CD collection is waiting</h3>
            <p>Uploaded albums will appear here automatically.</p>
          </div>
        )}

        <div className="cd-shelves">
          {songs.map(song => (
            <button
              key={song.id}
              className={`cd-case ${selectedSong?.id === song.id ? 'cd-selected' : ''}`}
              onClick={() => selectCD(song)}
            >
              <div className="cd-case-art">
                {song.artworkUrl
                  ? <img src={song.artworkUrl} alt={song.title} />
                  : <span>WHY_DM</span>}
              </div>
              <strong>{song.title}</strong>
              <small>{song.artist || 'Unknown artist'}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="discman-workbench">

        {/* CD PREPARATION DESK */}

        <div className="discman-preparation">
          <div className="discman-section-title">
            <small>STATION 01</small>
            <h2>Disc Preparation</h2>
            <p>Prepare your compact disc before playback.</p>
          </div>

          <div className="discman-desk">
            <div className="discman-jewel-case">
              <div className="discman-jewel-cover">
                {selectedSong?.artworkUrl
                  ? <img src={selectedSong.artworkUrl} alt="" />
                  : <span>ALBUM CASE</span>}
              </div>
              <div className="discman-jewel-label">COMPACT DISC CASE</div>
            </div>

            <div className="discman-loose-disc">
              {selectedSong?.artworkUrl && (
                <div className="discman-loose-label">
                  <img src={selectedSong.artworkUrl} alt="" />
                </div>
              )}
              <div className="discman-loose-hole" />
            </div>

            <div className={`discman-cloth ${stage === 'removed' ? 'cloth-ready' : ''}`}>
              <span>WHY_DM</span>
              <small>MICROFIBER CLOTH</small>
            </div>

            <div className="discman-prep-status">
              {!selectedSong && 'SELECT AN ALBUM FROM THE SHELF'}
              {stage === 'shelf' && selectedSong && 'DISC INSIDE JEWEL CASE'}
              {stage === 'removed' && 'DISC REMOVED — CLEAN IT'}
              {stage === 'cleaned' && 'DISC CLEANED — READY FOR PLAYER'}
              {stage === 'inserted' && 'DISC INSIDE THE DISCMAN'}
            </div>
          </div>

          <div className="discman-prep-actions">
            {!selectedSong && <span>Select an album to begin.</span>}

            {selectedSong && stage === 'shelf' && (
              <button onClick={removeCD}>01 · REMOVE CD FROM CASE</button>
            )}

            {selectedSong && stage === 'removed' && (
              <button onClick={cleanCD}>02 · CLEAN CD WITH CLOTH</button>
            )}

            {selectedSong && stage === 'cleaned' && (
              <button onClick={insertCD}>03 · INSERT CD INTO DISCMAN</button>
            )}

            {selectedSong && stage === 'inserted' && (
              <button onClick={ejectCD}>EJECT DISC</button>
            )}
          </div>
        </div>

        {/* PORTABLE DISCMAN */}

        <div className="discman-player-area">
          <div className="discman-product-heading">
            <div>
              <small>STATION 02</small>
              <h2>Portable Disc Player</h2>
            </div>
            <span>WHY_DM EDITION</span>
          </div>

          <div className="discman-device">
            <div className="discman-hinge" />

            <div className={`discman-lid ${lidOpen ? 'lid-raised' : 'lid-lowered'}`}>
              <div className="discman-lid-window">
                <span>COMPACT DISC DIGITAL AUDIO</span>
                <div className="discman-lid-logo">WHY_DM</div>
              </div>
              <div className="discman-lid-edge" />
            </div>

            <div className="discman-body">
              <div className="discman-brand">
                <strong>WHY_DM</strong>
                <span>PORTABLE CD PLAYER</span>
              </div>

              <div className="discman-display">
                <div>
                  <small>TRACK / NOW PLAYING</small>
                  <strong>
                    {stage === 'inserted' && selectedSong
                      ? selectedSong.title
                      : 'NO DISC'}
                  </strong>
                </div>
                <span>{isPlaying ? '▶' : '■'}</span>
              </div>

              <div className="discman-disc-compartment">
                {stage === 'inserted' && selectedSong ? (
                  <div className={`discman-playing-disc ${isPlaying ? 'disc-rotating' : ''}`}>
                    <div className="discman-playing-art">
                      {selectedSong.artworkUrl && (
                        <img src={selectedSong.artworkUrl} alt="" />
                      )}
                    </div>
                    <div className="discman-playing-hole" />
                  </div>
                ) : (
                  <span>DISC COMPARTMENT</span>
                )}
              </div>

              <div className="discman-device-controls">
                <button disabled={stage !== 'inserted' || lidOpen} onClick={() => seek(Math.max(0, currentTime - 10))}>◀◀</button>
                <button disabled={stage !== 'inserted' || lidOpen} onClick={togglePlayback}>{isPlaying ? 'Ⅱ' : '▶'}</button>
                <button disabled={stage !== 'inserted' || lidOpen} onClick={() => seek(Math.min(duration, currentTime + 10))}>▶▶</button>
                <button disabled={stage !== 'inserted'} onClick={lidOpen ? closeLid : () => { pause(); setLidOpen(true) }}>
                  {lidOpen ? 'CLOSE' : 'OPEN'}
                </button>
              </div>

              <div className="discman-time">
                <span>{Math.floor(currentTime / 60)}:{String(Math.floor(currentTime % 60)).padStart(2, '0')}</span>
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={duration ? currentTime : 0}
                  onChange={event => seek(Number(event.target.value))}
                  disabled={!duration || stage !== 'inserted' || lidOpen}
                  style={{ background: `linear-gradient(to right, var(--cd-accent) ${progress}%, #555 ${progress}%)` }}
                />
                <span>{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
              </div>
            </div>
          </div>

          {/* SEPARATE WIRED SPEAKERS */}

          <div className="discman-speakers">
            <div className="discman-speaker">
              <div className="discman-speaker-cone">
                <div />
              </div>
              <small>LEFT CHANNEL</small>
            </div>

            <div className="discman-speaker-connection">
              <span>WIRED STEREO CONNECTION</span>
              <div />
            </div>

            <div className="discman-speaker">
              <div className="discman-speaker-cone">
                <div />
              </div>
              <small>RIGHT CHANNEL</small>
            </div>
          </div>

          <p className="discman-footer">
            PORTABLE AUDIO • STEREO SPEAKERS • COMPACT DISC
          </p>
        </div>
      </section>
    </main>
  )
}
