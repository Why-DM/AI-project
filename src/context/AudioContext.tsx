
'use client'

import {
  createContext,
  useContext,
  useRef,
  useState,
  useEffect,
  ReactNode,
} from 'react'

type AudioContextType = {
  isPlaying: boolean
  currentTime: number
  duration: number
  volume: number
  currentSongUrl: string | null
  loadSong: (url: string) => void
  play: () => void
  pause: () => void
  seek: (time: number) => void
  changeVolume: (value: number) => void
}

const AudioContext = createContext<AudioContextType | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [currentSongUrl, setCurrentSongUrl] = useState<string | null>(null)

  useEffect(() => {
    const audio = new Audio()
    audio.volume = volume
    audioRef.current = audio

    const updateTime = () => setCurrentTime(audio.currentTime)
    const updateDuration = () => setDuration(audio.duration || 0)
    const handlePlay = () => setIsPlaying(true)
    const handlePause = () => setIsPlaying(false)
    const handleEnded = () => setIsPlaying(false)

    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('ended', handleEnded)

    return () => {
      audio.pause()
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('ended', handleEnded)
      audioRef.current = null
    }
  }, [])

  const loadSong = (url: string) => {
    if (!audioRef.current) return

    audioRef.current.pause()
    audioRef.current.src = url
    audioRef.current.load()

    setCurrentSongUrl(url)
    setCurrentTime(0)
    setDuration(0)
    setIsPlaying(false)
  }

  const play = () => {
    audioRef.current?.play().catch((error) => {
      console.error('Audio playback failed:', error)
    })
  }

  const pause = () => audioRef.current?.pause()

  const seek = (time: number) => {
    if (audioRef.current && Number.isFinite(time)) {
      audioRef.current.currentTime = Math.max(
        0,
        Math.min(time, audioRef.current.duration || 0)
      )
    }
  }

  const changeVolume = (value: number) => {
    const safeValue = Math.max(0, Math.min(1, value))
    setVolume(safeValue)

    if (audioRef.current) {
      audioRef.current.volume = safeValue
    }
  }

  return (
    <AudioContext.Provider
      value={{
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
      }}
    >
      {children}
    </AudioContext.Provider>
  )
}

export function useAudio() {
  const context = useContext(AudioContext)

  if (!context) {
    throw new Error('useAudio must be used inside AudioProvider')
  }

  return context
}
