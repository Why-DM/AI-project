
'use client'

import { useState } from 'react'
import { useAudio } from '../../context/AudioContext'
import { useMusicCollection } from '../../hooks/useMusicCollection'
import type { Song } from '../../lib/songs'

type Props = {
  theme: string
}

export default function CassettePlayer({ theme }: Props) {
  const {
    isPlaying,
    currentTime,
    duration,
    loadSong,
    play,
    pause,
    seek,
  } = useAudio()

  const { songs, loading, error } = useMusicCollection()

  const [selectedSong, setSelectedSong] = useState<Song | null>(null)
  const [inserted, setInserted] = useState(false)

  function selectCassette(song: Song) {
    pause()
    setSelectedSong(song)
    setInserted(false)
  }

  function insertCassette() {
    if (!selectedSong) return

    loadSong(selectedSong.audioUrl)
    setInserted(true)
  }

  function ejectCassette() {
    pause()
    setInserted(false)
  }

  function togglePlayback() {
    if (!inserted || !selectedSong) return

    if (isPlaying) {
      pause()
    } else {
      if (selectedSong.audioUrl !== undefined) {
        play()
      }
    }
  }

  function skip(seconds: number) {
    if (!inserted) return
    seek(currentTime + seconds)
  }

  const progress =
    duration > 0 ? (currentTime / duration) * 100 : 0

  return (
    <section className={`cassette-player cassette-${theme}`}>
      <div className="cassette-heading">
        <p>PLAYER 01 / ANALOG AUDIO</p>
        <h2>The Cassette Room</h2>
        <span>SELECT A TAPE • INSERT • PLAY</span>
      </div>

      <div className="cassette-room-layout">

        {/* CASSETTE COLLECTION */}

        <section className="cassette-collection">
          <div className="cassette-section-heading">
            <div>
              <span>THE ARCHIVE</span>
              <h3>Cassette Collection</h3>
            </div>

            <small>{songs.length} TAPES</small>
          </div>

          {loading && (
            <p className="cassette-message">
              Loading your cassette collection...
            </p>
          )}

          {error && (
            <p className="cassette-error">
              Could not load your music: {error}
            </p>
          )}

          {!loading && !error && songs.length === 0 && (
            <div className="cassette-empty">
              <span>▤</span>
              <h3>Your shelves are empty</h3>
              <p>Upload songs to see their cassettes here.</p>
            </div>
          )}

          <div className="cassette-shelf">
            {songs.map((song, index) => (
              <button
                key={song.id}
                className={`cassette-shelf-item ${
                  selectedSong?.id === song.id
                    ? 'cassette-selected'
                    : ''
                }`}
                onClick={() => selectCassette(song)}
                title={`Select ${song.title}`}
              >
                <div className="cassette-case">
                  {song.artworkUrl ? (
                    <img
                      src={song.artworkUrl}
                      alt={`${song.title} cassette artwork`}
                    />
                  ) : (
                    <div className="cassette-no-art">
                      WHY_DM
                    </div>
                  )}

                  <span className="cassette-case-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <span className="cassette-shelf-title">
                  {song.title}
                </span>

                <small>
                  {song.artist || 'Unknown artist'}
                </small>
              </button>
            ))}
          </div>

          <div className="cassette-wood-shelf" />
          <div className="cassette-shelf-shadow" />
        </section>

        {/* SELECTED CASSETTE DETAILS */}

        <section className="cassette-details">
          <span className="cassette-small-label">
            SELECTED TAPE
          </span>

          {selectedSong ? (
            <>
              <div className="cassette-detail-art">
                {selectedSong.artworkUrl ? (
                  <img
                    src={selectedSong.artworkUrl}
                    alt={selectedSong.title}
                  />
                ) : (
                  <div>WHY_DM</div>
                )}
              </div>

              <h3>{selectedSong.title}</h3>

              <p>
                {selectedSong.artist || 'Unknown artist'}
              </p>

              <small>
                {selectedSong.year || 'YEAR UNKNOWN'}
                {' • '}
                {selectedSong.genre || 'UNCLASSIFIED'}
              </small>

              {!inserted ? (
                <button
                  className="cassette-insert-button"
                  onClick={insertCassette}
                >
                  INSERT INTO BOOMBOX
                </button>
              ) : (
                <button
                  className="cassette-insert-button"
                  onClick={ejectCassette}
                >
                  EJECT CASSETTE
                </button>
              )}
            </>
          ) : (
            <div className="cassette-no-selection">
              <span>♫</span>
              <p>Select a cassette from the shelf.</p>
            </div>
          )}
        </section>

      </div>

      {/* BOOMBOX */}

      <section className="boombox-section">
        <div className="boombox-caption">
          <span>WHY_DM AUDIO SYSTEMS</span>
          <h3>THE BOOMBOX</h3>
          <small>STEREO CASSETTE RECORDER • MODEL 1988</small>
        </div>

        <div className="boombox">

          <div className="boombox-top">
            <span>◉ POWER</span>
            <span>STEREO FM / AM</span>
            <span>WHY_DM • 1988</span>
          </div>

          <div className="boombox-main">

            {/* LEFT SPEAKER */}

            <div className="boombox-speaker">
              <div className="speaker-rim">
                <div className="speaker-cone">
                  <div className="speaker-dust-cap" />
                </div>
              </div>
              <span>LEFT CHANNEL</span>
            </div>

            {/* CASSETTE DECK */}

            <div className="boombox-center">
              <div className="boombox-radio-display">
                <div>
                  <small>NOW PLAYING</small>
                  <strong>
                    {inserted && selectedSong
                      ? selectedSong.title
                      : 'NO CASSETTE'}
                  </strong>
                </div>

                <span>
                  {isPlaying ? '▶ PLAY' : '■ STOP'}
                </span>
              </div>

              <div className="cassette-deck">
                <div className="cassette-deck-label">
                  AUTO REVERSE CASSETTE DECK
                </div>

                {inserted && selectedSong ? (
                  <div className="cassette inserted-cassette">
                    {selectedSong.artworkUrl ? (
                      <img
                        src={selectedSong.artworkUrl}
                        alt={selectedSong.title}
                      />
                    ) : (
                      <div className="cassette-label">
                        WHY_DM MUSIC
                      </div>
                    )}

                    <div className="cassette-window">
                      <div className="cassette-tape">
                        <div
                          className={`cassette-reel ${
                            isPlaying ? 'spinning' : ''
                          }`}
                        >
                          <span />
                        </div>

                        <div
                          className={`cassette-reel ${
                            isPlaying ? 'spinning' : ''
                          }`}
                        >
                          <span />
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="empty-cassette-deck">
                    <span>CASSETTE DECK</span>
                    <small>INSERT TAPE</small>
                  </div>
                )}
              </div>

              <div className="boombox-tape-counter">
                <span>TAPE COUNTER</span>
                <strong>
                  {inserted ? '001' : '000'}
                </strong>
                <span>
                  {inserted ? 'TAPE LOADED' : 'DECK EMPTY'}
                </span>
              </div>
            </div>

            {/* RIGHT SPEAKER */}

            <div className="boombox-speaker">
              <div className="speaker-rim">
                <div className="speaker-cone">
                  <div className="speaker-dust-cap" />
                </div>
              </div>
              <span>RIGHT CHANNEL</span>
            </div>

          </div>

          {/* PHYSICAL CONTROLS */}

          <div className="boombox-bottom">

            <div className="boombox-equalizer">
              {Array.from({ length: 12 }).map((_, index) => (
                <span
                  key={index}
                  className={isPlaying ? 'equalizer-active' : ''}
                  style={{
                    animationDelay: `${index * 0.08}s`,
                  }}
                />
              ))}
            </div>

            <div className="cassette-controls">
              <button
                disabled={!inserted}
                onClick={() => skip(-10)}
                title="Rewind 10 seconds"
              >
                ◀◀
                <small>REW</small>
              </button>

              <button
                disabled={!inserted}
                onClick={isPlaying ? pause : togglePlayback}
              >
                {isPlaying ? 'Ⅱ' : '▶'}
                <small>{isPlaying ? 'PAUSE' : 'PLAY'}</small>
              </button>

              <button
                disabled={!inserted}
                onClick={() => skip(10)}
                title="Fast forward 10 seconds"
              >
                ▶▶
                <small>F.FWD</small>
              </button>

              <button
                disabled={!inserted}
                onClick={ejectCassette}
              >
                ⏏
                <small>EJECT</small>
              </button>
            </div>

            <div className="boombox-volume">
              <span>VOLUME</span>
              <div className="volume-knob" />
            </div>

          </div>

          {/* PROGRESS */}

          <div className="boombox-progress">
            <span>
              {Math.floor(currentTime / 60)}:
              {String(Math.floor(currentTime % 60)).padStart(2, '0')}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 100}
              value={duration ? currentTime : 0}
              onChange={(event) =>
                seek(Number(event.target.value))
              }
              disabled={!inserted || !duration}
              style={{
                background: `linear-gradient(to right, var(--cassette-accent) ${progress}%, #333 ${progress}%)`,
              }}
            />

            <span>
              {Math.floor(duration / 60)}:
              {String(Math.floor(duration % 60)).padStart(2, '0')}
            </span>
          </div>

          <div className="boombox-bottom-brand">
            WHY_DM • ANALOG MUSIC COLLECTION • STEREO SOUND
          </div>

        </div>
      </section>
    </section>
  )
}
