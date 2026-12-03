
'use client'

import { useEffect, useState } from 'react'
import { getSongs, Song } from '../lib/songs'
import { useAudio } from '../context/AudioContext'

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return '0:00'

  const minutes = Math.floor(seconds / 60)
  const remaining = Math.floor(seconds % 60)

  return `${minutes}:${String(remaining).padStart(2, '0')}`
}

export default function MusicLibrary() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  useEffect(() => {
    async function loadLibrary() {
      try {
        const library = await getSongs()
        setSongs(library)
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Could not load music library.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadLibrary()
  }, [])

  const selectedSong = songs.find(
    (song) => song.audioUrl === currentSongUrl
  )

  function playSong(song: Song) {
    if (song.audioUrl === currentSongUrl) {
      if (isPlaying) {
        pause()
      } else {
        play()
      }
      return
    }

    loadSong(song.audioUrl)
    play()
  }

  return (
    <section className="music-library">
      <div className="library-heading">
        <div>
          <p className="eyebrow">03 / YOUR COLLECTION</p>
          <h2>Music library</h2>
        </div>
        <span className="count">{songs.length} / 10 SONGS</span>
      </div>

      {loading && <p>Loading your music collection...</p>}

      {error && (
        <p className="library-error">
          Could not load songs: {error}
        </p>
      )}

      {!loading && !error && songs.length === 0 && (
        <div className="empty-library">
          <div className="empty-icon">♫</div>
          <h3>Your collection starts here.</h3>
          <p>
            Your uploaded songs will appear here.
            You haven't added any music yet.
          </p>
        </div>
      )}

      {songs.length > 0 && (
        <div className="song-list">
          {songs.map((song) => {
            const active = song.audioUrl === currentSongUrl

            return (
              <div className="song-row" key={song.id}>
                <div className="song-artwork">
                  {song.artworkUrl ? (
                    <img src={song.artworkUrl} alt="" />
                  ) : (
                    <span>♫</span>
                  )}
                </div>

                <div className="song-information">
                  <strong>{song.title}</strong>
                  <small>{song.artist || 'Unknown artist'}</small>
                </div>

                <button
                  className="song-play-button"
                  onClick={() => playSong(song)}
                  aria-label={
                    active && isPlaying ? 'Pause song' : 'Play song'
                  }
                >
                  {active && isPlaying ? 'Ⅱ' : '▶'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="playback-panel">
        <div className="now-playing">
          <div>
            <p className="eyebrow">NOW PLAYING</p>
            <strong>{selectedSong?.title || 'Nothing playing'}</strong>
            <small>{selectedSong?.artist || 'Choose a song to begin'}</small>
          </div>

          <button
            className="main-play-button"
            onClick={() => (isPlaying ? pause() : play())}
            disabled={!currentSongUrl}
          >
            {isPlaying ? 'Ⅱ PAUSE' : '▶ PLAY'}
          </button>
        </div>

        <div className="progress-row">
          <span>{formatTime(currentTime)}</span>

          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={(event) => seek(Number(event.target.value))}
            disabled={!duration}
            aria-label="Seek through song"
          />

          <span>{formatTime(duration)}</span>
        </div>

        <div className="volume-row">
          <span>VOLUME</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) => changeVolume(Number(event.target.value))}
            aria-label="Volume"
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
      </div>
    </section>
  )
}
