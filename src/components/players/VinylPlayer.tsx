
'use client'

import { useState } from 'react'
import { useAudio } from '../../context/AudioContext'
import { useMusicCollection } from '../../hooks/useMusicCollection'
import type { Song } from '../../lib/songs'

type Props = { theme: string }

export default function VinylPlayer({ theme }: Props) {
  const { songs, loading, error } = useMusicCollection()
  const {
    isPlaying,
    currentTime,
    duration,
    loadSong,
    play,
    pause,
    seek,
  } = useAudio()

  const [selectedSong, setSelectedSong] = useState<Song | null>(null)
  const [recordPlaced, setRecordPlaced] = useState(false)
  const [needleDown, setNeedleDown] = useState(false)

  function selectRecord(song: Song) {
    pause()
    setSelectedSong(song)
    setRecordPlaced(false)
    setNeedleDown(false)
  }

  function placeRecord() {
    if (!selectedSong) return

    pause()
    loadSong(selectedSong.audioUrl)
    setRecordPlaced(true)
    setNeedleDown(false)
  }

  function lowerNeedle() {
    if (!recordPlaced) return
    setNeedleDown(true)
    play()
  }

  function liftNeedle() {
    pause()
    setNeedleDown(false)
  }

  function ejectRecord() {
    pause()
    setNeedleDown(false)
    setRecordPlaced(false)
  }

  function togglePlayback() {
    if (!recordPlaced || !needleDown) return
    if (isPlaying) pause()
    else play()
  }

  const progress = duration
    ? (currentTime / duration) * 100
    : 0

  return (
    <main className={`vinyl-room vinyl-${theme}`}>

      <header className="vinyl-heading">
        <p>WHY_DM MUSIC ARCHIVE / PLAYER 04</p>
        <h1>The Vinyl Room</h1>
        <span>AN ANALOG LISTENING EXPERIENCE</span>
      </header>

      {/* RECORD COLLECTION */}

      <section className="vinyl-library">
        <div className="vinyl-library-heading">
          <div>
            <small>THE RECORD ARCHIVE</small>
            <h2>YOUR VINYL COLLECTION</h2>
          </div>
          <span>{songs.length} RECORDS</span>
        </div>

        {loading && <p>Loading collection...</p>}
        {error && <p className="vinyl-error">{error}</p>}

        {!loading && !error && songs.length === 0 && (
          <div className="vinyl-empty">
            <span>◉</span>
            <h3>The shelves are waiting</h3>
            <p>Your album sleeves will appear here after you upload your music.</p>
          </div>
        )}

        <div className="vinyl-shelves">
          {songs.map((song) => (
            <button
              key={song.id}
              className={`vinyl-sleeve ${selectedSong?.id === song.id ? 'vinyl-selected' : ''}`}
              onClick={() => selectRecord(song)}
            >
              <div className="vinyl-sleeve-art">
                {song.artworkUrl ? (
                  <img src={song.artworkUrl} alt={song.title} />
                ) : (
                  <span>WHY_DM</span>
                )}
              </div>
              <strong>{song.title}</strong>
              <small>{song.artist || 'Unknown artist'}</small>
            </button>
          ))}
        </div>
      </section>

      {/* TURNTABLE AREA */}

      <section className="vinyl-workbench">

        <div className="vinyl-now-playing">
          <small>NOW ON THE TURNTABLE</small>

          {selectedSong ? (
            <>
              <div className="vinyl-current-art">
                {selectedSong.artworkUrl ? (
                  <img src={selectedSong.artworkUrl} alt={selectedSong.title} />
                ) : (
                  <span>WHY_DM</span>
                )}
              </div>

              <h3>{selectedSong.title}</h3>
              <p>{selectedSong.artist || 'Unknown artist'}</p>

              <div className="vinyl-status">
                {!recordPlaced && 'RECORD IN ITS SLEEVE'}
                {recordPlaced && !needleDown && 'RECORD ON PLATTER · NEEDLE UP'}
                {recordPlaced && needleDown && isPlaying && 'PLAYING · NEEDLE DOWN'}
                {recordPlaced && needleDown && !isPlaying && 'PAUSED · NEEDLE DOWN'}
              </div>

              {!recordPlaced && (
                <button onClick={placeRecord}>
                  PLACE RECORD ON TURNTABLE
                </button>
              )}

              {recordPlaced && !needleDown && (
                <button onClick={lowerNeedle}>
                  LOWER THE NEEDLE
                </button>
              )}

              {recordPlaced && needleDown && (
                <button onClick={liftNeedle}>
                  LIFT THE NEEDLE
                </button>
              )}

              {recordPlaced && (
                <button className="vinyl-eject" onClick={ejectRecord}>
                  RETURN RECORD TO SLEEVE
                </button>
              )}
            </>
          ) : (
            <div className="vinyl-no-selection">
              <span>◉</span>
              <p>Select a record from the shelves to begin.</p>
            </div>
          )}
        </div>

        <div className="vinyl-turntable-section">
          <div className="vinyl-turntable-heading">
            <div>
              <small>ANALOG AUDIO EQUIPMENT</small>
              <h2>The Turntable</h2>
            </div>
            <span>WHY_DM · MODEL 1978</span>
          </div>

          <div className="vinyl-table">

            <div className="vinyl-table-brand">
              <strong>WHY_DM</strong>
              <span>STEREO RECORD PLAYER</span>
            </div>

            {/* PLATTER */}

            <div className="vinyl-platter">
              <div className="vinyl-platter-rim">
                <div className={`vinyl-record ${isPlaying && needleDown ? 'vinyl-spinning' : ''}`}>
                  <div className="vinyl-grooves" />

                  {recordPlaced && selectedSong?.artworkUrl ? (
                    <div className="vinyl-record-label">
                      <img src={selectedSong.artworkUrl} alt="" />
                    </div>
                  ) : (
                    <div className="vinyl-record-label vinyl-default-label">
                      <span>WHY_DM</span>
                      <small>33⅓ RPM</small>
                    </div>
                  )}

                  <div className="vinyl-record-hole" />
                </div>

                <div className="vinyl-spindle" />
              </div>
            </div>

            {/* TONEARM */}

            <div className={`vinyl-tonearm ${needleDown ? 'needle-down' : 'needle-up'}`}>
              <div className="vinyl-tonearm-base">
                <div />
              </div>
              <div className="vinyl-tonearm-shaft" />
              <div className="vinyl-tonearm-head">
                <div />
              </div>
            </div>

            <div className="vinyl-speed-control">
              <span>33</span>
              <div className="vinyl-speed-light" />
              <span>45</span>
            </div>

            <div className="vinyl-power-light" />
            <div className="vinyl-table-edge" />
          </div>

          {/* PLAYER CONTROLS */}

          <div className="vinyl-controls">
            <button
              disabled={!recordPlaced}
              onClick={togglePlayback}
            >
              {isPlaying ? 'Ⅱ PAUSE' : '▶ PLAY'}
            </button>

            <button
              disabled={!recordPlaced || !needleDown}
              onClick={liftNeedle}
            >
              LIFT NEEDLE
            </button>

            <button
              disabled={!recordPlaced}
              onClick={ejectRecord}
            >
              EJECT
            </button>
          </div>

          <div className="vinyl-progress">
            <span>
              {Math.floor(currentTime / 60)}:
              {String(Math.floor(currentTime % 60)).padStart(2, '0')}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 100}
              value={duration ? currentTime : 0}
              onChange={(event) => seek(Number(event.target.value))}
              disabled={!duration}
              style={{
                background: `linear-gradient(to right, var(--vinyl-accent) ${progress}%, #555 ${progress}%)`,
              }}
            />

            <span>
              {Math.floor(duration / 60)}:
              {String(Math.floor(duration % 60)).padStart(2, '0')}
            </span>
          </div>

          <p className="vinyl-equipment-footer">
            33⅓ RPM · BELT DRIVE · STEREO SOUND
          </p>
        </div>
      </section>
    </main>
  )
}
