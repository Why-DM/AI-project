
import { supabase } from './supabase'

export type Song = {
  id: string
  title: string
  artist: string | null
  album_id: string | null
  year: number | null
  genre: string | null
  audio_path: string
  artwork_path: string | null
  audioUrl: string
  artworkUrl: string | null
}

export async function getSongs(): Promise<Song[]> {
  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  const songs = await Promise.all(
    (data ?? []).map(async (song) => {
      const { data: audioData, error: audioError } =
        await supabase.storage
          .from('music-files')
          .createSignedUrl(song.audio_path, 3600)

      if (audioError) {
        throw new Error(`Audio URL error: ${audioError.message}`)
      }

      let artworkUrl: string | null = null

      if (song.artwork_path) {
        const { data: artworkData, error: artworkError } =
          await supabase.storage
            .from('fake-art')
            .createSignedUrl(song.artwork_path, 3600)

        if (artworkError) {
          console.error('Artwork URL error:', artworkError.message)
        } else {
          artworkUrl = artworkData.signedUrl
        }
      }

      return {
        ...song,
        audioUrl: audioData.signedUrl,
        artworkUrl,
      }
    })
  )

  return songs
}
