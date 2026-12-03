
'use client'

import { useCallback, useEffect, useState } from 'react'
import { getSongs, Song } from '../lib/songs'

export function useMusicCollection() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshSongs = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const library = await getSongs()
      setSongs(library)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load music collection.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshSongs()
  }, [refreshSongs])

  return {
    songs,
    loading,
    error,
    refreshSongs,
  }
}
