
'use client'

import { useEffect, useState } from 'react'
import { useMusicCollection } from '../../hooks/useMusicCollection'
import { useAudio } from '../../context/AudioContext'
import type { Song } from '../../lib/songs'
import MaestroCursor from '../MaestroCursor'

type Props = {
  theme: string
}

export default function StandardPlayer({ theme }: Props) {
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
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [favourites, setFavourites] = useState<string[]>([])
  const [recentlyPlayed, setRecentlyPlayed] = useState<string[]>([])
  const [queue, setQueue] = useState<Song[]>([])
  const [view, setView] = useState('Library')

  useEffect(() => {
    if (songs.length > 0 && !selectedSong) {
      setSelectedSong(songs[0])
    }
  }, [songs, selectedSong])

  const genres = ['All', ...Array.from(
    new Set(songs.map((song) => song.genre).filter(Boolean) as string[])
  )]

  const filteredSongs = songs.filter((song) => {
    const matchesSearch =
      song.title.toLowerCase().includes(search.toLowerCase()) ||
      (song.artist || '').toLowerCase().includes(search.toLowerCase())

    const matchesGenre =
      activeFilter === 'All' || song.genre === activeFilter

    return matchesSearch && matchesGenre
  })

  function formatTime(seconds: number) {
    if (!Number.isFinite(seconds)) return '0:00'
    const minutes = Math.floor(seconds / 60)
    const remaining = Math.floor(seconds % 60)
    return `${minutes}:${String(remaining).padStart(2, '0')}`
  }

  function playSong(song: Song) {
    setSelectedSong(song)
    loadSong(song.audioUrl)
    setRecentlyPlayed((previous) => [
      song.id,
      ...previous.filter((id) => id !== song.id),
    ])
    window.setTimeout(() => play(), 150)
  }

  function togglePlay() {
    if (!selectedSong) return

    if (currentSongUrl !== selectedSong.audioUrl) {
      playSong(selectedSong)
      return
    }

    if (isPlaying) pause()
    else play()
  }

  function toggleFavourite(song: Song) {
    setFavourites((previous) =>
      previous.includes(song.id)
        ? previous.filter((id) => id !== song.id)
        : [...previous, song.id]
    )
  }

  function addToQueue(song: Song) {
    setQueue((previous) => [...previous, song])
  }

  function playNext() {
    if (queue.length > 0) {
      const next = queue[0]
      setQueue((previous) => previous.slice(1))
      playSong(next)
      return
    }

    if (!selectedSong || songs.length === 0) return

    const index = songs.findIndex((song) => song.id === selectedSong.id)
    playSong(songs[(index + 1) % songs.length])
  }

  const displayedSongs =
    view === 'Favourites'
      ? filteredSongs.filter((song) => favourites.includes(song.id))
      : view === 'Recently Played'
        ? filteredSongs.filter((song) => recentlyPlayed.includes(song.id))
        : view === 'Queue'
          ? queue
          : filteredSongs

  return (
    <main className={`standard-room theme-${theme}`}>
      <MaestroCursor theme={theme} mode="standard" />

      <aside className="standard-sidebar">
        <div className="standard-brand">
          <span>♫</span>
          <div>
            <strong>WHY_DM</strong>
            <small>MUSIC</small>
          </div>
        </div>

        <p className="standard-nav-heading">YOUR SPACE</p>

        {['Library', 'Favourites', 'Recently Played', 'Queue'].map((item) => (
          <button
            key={item}
            className={view === item ? 'active' : ''}
            onClick={() => setView(item)}
          >
            {item === 'Library' && '▤'}
            {item === 'Favourites' && '♡'}
            {item === 'Recently Played' && '◷'}
            {item === 'Queue' && '☷'}
            <span>{item}</span>
          </button>
        ))}

        <div className="standard-sidebar-bottom">
          <span>WHY_DM MUSIC</span>
          <small>YOUR PERSONAL COLLECTION</small>
        </div>
      </aside>

      <section className="standard-main">
        <header className="standard-topbar">
          <div>
            <span>YOUR MUSIC UNIVERSE</span>
            <h1>{view}</h1>
          </div>

          <input
            className="standard-search"
            placeholder="Search songs or artists..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </header>

        <div className="standard-content">
          <section className="standard-hero">
            <div>
              <span>WELCOME TO YOUR COLLECTION</span>
              <h2>Every song has a place.</h2>
              <p>Your music, your atmosphere, your world.</p>
              <button onClick={() => setView('Library')}>
                EXPLORE LIBRARY →
              </button>
            </div>

            <div className="standard-hero-art">
              {selectedSong?.artworkUrl ? (
                <img src={selectedSong.artworkUrl} alt="" />
              ) : (
                <span>♫</span>
              )}
            </div>
          </section>

          <section className="standard-library-section">
            <div className="standard-section-heading">
              <div>
                <span>THE COLLECTION</span>
                <h2>{view === 'Library' ? 'Your Tracks' : view}</h2>
              </div>
              <small>{displayedSongs.length} TRACKS</small>
            </div>

            <div className="standard-filters">
              {genres.map((genre) => (
                <button
                  key={genre}
                  className={activeFilter === genre ? 'active' : ''}
                  onClick={() => setActiveFilter(genre)}
                >
                  {genre}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="standard-message">Loading your collection...</p>
            ) : error ? (
              <p className="standard-message">Unable to load music: {error}</p>
            ) : displayedSongs.length === 0 ? (
              <div className="standard-empty">
                <span>♫</span>
                <h3>{songs.length === 0 ? 'Your library is waiting.' : 'Nothing here yet.'}</h3>
                <p>
                  {songs.length === 0
                    ? 'Your songs will appear here once you upload them after hosting.'
                    : 'Try another search or add some songs to this collection.'}
                </p>
              </div>
            ) : (
              <div className="standard-track-list">
                {displayedSongs.map((song, index) => (
                  <div
                    key={song.id}
                    className={`standard-track ${selectedSong?.id === song.id ? 'selected' : ''}`}
                  >
                    <span className="standard-track-number">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <button
                      className="standard-track-art"
                      onClick={() => playSong(song)}
                    >
                      {song.artworkUrl ? (
                        <img src={song.artworkUrl} alt="" />
                      ) : '♫'}
                    </button>

                    <button
                      className="standard-track-info"
                      onClick={() => playSong(song)}
                    >
                      <strong>{song.title}</strong>
                      <small>{song.artist || 'Unknown artist'}</small>
                    </button>

                    <span className="standard-track-genre">
                      {song.genre || 'Unknown genre'}
                    </span>

                    <button
                      className="standard-icon-button"
                      onClick={() => toggleFavourite(song)}
                      title="Favourite"
                    >
                      {favourites.includes(song.id) ? '♥' : '♡'}
                    </button>

                    <button
                      className="standard-icon-button"
                      onClick={() => addToQueue(song)}
                      title="Add to queue"
                    >
                      +
                    </button>

                    <button
                      className="standard-track-play"
                      onClick={() => playSong(song)}
                    >
                      {selectedSong?.id === song.id && isPlaying ? 'Ⅱ' : '▶'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </section>

      <footer className="standard-player-bar">
        <div className="standard-now-playing">
          <div className="standard-now-art">
            {selectedSong?.artworkUrl ? (
              <img src={selectedSong.artworkUrl} alt="" />
            ) : '♫'}
          </div>
          <div>
            <strong>{selectedSong?.title || 'Nothing playing'}</strong>
            <small>{selectedSong?.artist || 'Select a song'}</small>
          </div>
          {selectedSong && (
            <button
              onClick={() => toggleFavourite(selectedSong)}
              className="standard-icon-button"
            >
              {favourites.includes(selectedSong.id) ? '♥' : '♡'}
            </button>
          )}
        </div>

        <div className="standard-playback">
          <div className="standard-playback-controls">
            <button onClick={() => seek(0)}>|◀</button>
            <button className="standard-play-button" onClick={togglePlay}>
              {isPlaying ? 'Ⅱ' : '▶'}
            </button>
            <button onClick={playNext}>▶|</button>
          </div>

          <div className="standard-timeline">
            <span>{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={Math.min(currentTime, duration || 100)}
              onChange={(event) => seek(Number(event.target.value))}
            />
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        <div className="standard-volume">
          <span>♫</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(event) => changeVolume(Number(event.target.value))}
          />
        </div>
      </footer>
    </main>
  )
}
