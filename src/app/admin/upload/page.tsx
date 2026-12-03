
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '../../../lib/supabase'

export default function UploadPage() {
  const router = useRouter()

  const [checking, setChecking] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [songCount, setSongCount] = useState(0)

  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [album, setAlbum] = useState('')
  const [year, setYear] = useState('')
  const [genre, setGenre] = useState('')

  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [artworkFile, setArtworkFile] = useState<File | null>(null)

  useEffect(() => {
    async function checkAdmin() {
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError || !user) {
        router.replace('/admin/login')
        return
      }

      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin')

      if (adminError || !isAdmin) {
        await supabase.auth.signOut()
        router.replace('/admin/login')
        return
      }

      const { count, error: countError } = await supabase
        .from('songs')
        .select('*', { count: 'exact', head: true })

      if (countError) {
        setError(`Could not check song count: ${countError.message}`)
      }

      setSongCount(count ?? 0)
      setChecking(false)
    }

    checkAdmin()
  }, [router])

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    // Capture the form before any asynchronous operations.
    const form = e.currentTarget

    setError('')
    setMessage('')

    if (!audioFile || !artworkFile) {
      setError('Please select both an MP3 file and album artwork.')
      return
    }

    if (
      audioFile.type !== 'audio/mpeg' &&
      !audioFile.name.toLowerCase().endsWith('.mp3')
    ) {
      setError('Please select an MP3 audio file.')
      return
    }

    if (!artworkFile.type.startsWith('image/')) {
      setError('Please select a valid image for the artwork.')
      return
    }

    if (songCount >= 10) {
      setError('Your library already has 10 songs.')
      return
    }

    setUploading(true)

    const timestamp = Date.now()

    const safeName = `${timestamp}-${audioFile.name.replace(/[^a-zA-Z0-9.-]/g, '-')}`
    const artworkName = `${timestamp}-${artworkFile.name.replace(/[^a-zA-Z0-9.-]/g, '-')}`

    let audioPath: string | null = null
    let originalArtworkPath: string | null = null
    let fakeArtworkPath: string | null = null
    let albumId: string | null = null
    let songInserted = false

    try {
      // 1. Upload MP3.
      const { data: audioData, error: audioError } =
        await supabase.storage
          .from('music-files')
          .upload(safeName, audioFile, {
            contentType: 'audio/mpeg',
            upsert: false,
          })

      if (audioError) {
        throw new Error(`MP3 upload failed: ${audioError.message}`)
      }

      audioPath = audioData.path

      // 2. Upload original artwork.
      const { data: originalData, error: originalError } =
        await supabase.storage
          .from('og-art')
          .upload(artworkName, artworkFile, {
            upsert: false,
          })

      if (originalError) {
        throw new Error(`Original artwork upload failed: ${originalError.message}`)
      }

      originalArtworkPath = originalData.path

      // 3. Create square artwork.
      const image = await createImageBitmap(artworkFile)

      const canvas = document.createElement('canvas')
      const size = Math.min(image.width, image.height)
      const startX = (image.width - size) / 2
      const startY = (image.height - size) / 2

      canvas.width = 600
      canvas.height = 600

      const context = canvas.getContext('2d')

      if (!context) {
        throw new Error('Could not process album artwork.')
      }

      context.drawImage(
        image,
        startX,
        startY,
        size,
        size,
        0,
        0,
        600,
        600
      )

      image.close()

      const squareArtwork = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob)
            } else {
              reject(new Error('Could not create square artwork.'))
            }
          },
          'image/jpeg',
          0.9
        )
      })

      // 4. Upload formatted artwork.
      const fakeArtworkName = `${timestamp}-square.jpg`

      const { data: fakeData, error: fakeError } =
        await supabase.storage
          .from('fake-art')
          .upload(fakeArtworkName, squareArtwork, {
            contentType: 'image/jpeg',
            upsert: false,
          })

      if (fakeError) {
        throw new Error(`Formatted artwork upload failed: ${fakeError.message}`)
      }

      fakeArtworkPath = fakeData.path

      // 5. Find existing album.
      const { data: existingAlbums, error: albumSearchError } =
        await supabase
          .from('albums')
          .select('id')
          .eq('name', album.trim())
          .eq('artist', artist.trim())
          .limit(1)

      if (albumSearchError) {
        throw new Error(`Album lookup failed: ${albumSearchError.message}`)
      }

      if (existingAlbums && existingAlbums.length > 0) {
        albumId = existingAlbums[0].id
      } else {
        // 6. Create album if it doesn't exist.
        const { data: newAlbum, error: albumError } =
          await supabase
            .from('albums')
            .insert({
              name: album.trim(),
              artist: artist.trim(),
              year: year ? Number(year) : null,
              cover_path: originalArtworkPath,
            })
            .select('id')
            .single()

        if (albumError) {
          throw new Error(`Album creation failed: ${albumError.message}`)
        }

        albumId = newAlbum.id
      }

      // 7. Insert song record only after all files are uploaded.
      const { error: songError } = await supabase
        .from('songs')
        .insert({
          title: title.trim(),
          artist: artist.trim(),
          album_id: albumId,
          year: year ? Number(year) : null,
          genre: genre.trim() || null,
          audio_path: audioPath,
          artwork_path: fakeArtworkPath,
        })

      if (songError) {
        throw new Error(`Song database insertion failed: ${songError.message}`)
      }

      songInserted = true

      // 8. Update interface.
      setSongCount((count) => count + 1)
      setMessage('Song uploaded successfully!')

      setTitle('')
      setArtist('')
      setAlbum('')
      setYear('')
      setGenre('')
      setAudioFile(null)
      setArtworkFile(null)

      // Safe because the form was captured before awaiting.
      form.reset()

    } catch (err) {
      console.error('Upload failed:', err)

      // Clean up uploaded files if the song was not inserted.
      if (!songInserted) {
        const cleanupErrors: string[] = []

        if (audioPath) {
          const { error } = await supabase.storage
            .from('music-files')
            .remove([audioPath])

          if (error) cleanupErrors.push(error.message)
        }

        if (originalArtworkPath) {
          const { error } = await supabase.storage
            .from('og-art')
            .remove([originalArtworkPath])

          if (error) cleanupErrors.push(error.message)
        }

        if (fakeArtworkPath) {
          const { error } = await supabase.storage
            .from('fake-art')
            .remove([fakeArtworkPath])

          if (error) cleanupErrors.push(error.message)
        }

        if (cleanupErrors.length > 0) {
          console.error('File cleanup errors:', cleanupErrors)
        }
      }

      setError(
        err instanceof Error ? err.message : 'Upload failed.'
      )

    } finally {
      setUploading(false)
    }
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-[#101010] text-white flex items-center justify-center">
        Checking admin access...
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#101010] text-white px-5 py-10 md:px-12">
      <div className="max-w-3xl mx-auto">

        <Link
          href="/admin"
          className="text-amber-400 hover:underline"
        >
          ← Back to Admin Studio
        </Link>

        <p className="text-xs tracking-[0.4em] text-amber-400 mt-10">
          WHY_DM MUSIC
        </p>

        <h1 className="text-4xl font-semibold mt-3">
          Music Upload Studio
        </h1>

        <p className="text-white/50 mt-2">
          {songCount} of 10 songs in your library
        </p>

        <form
          onSubmit={handleUpload}
          className="mt-10 bg-[#1b1b1b] border border-white/10 rounded-2xl p-6 md:p-8 space-y-6"
        >

          <div>
            <label className="block text-sm mb-2">
              Song Title *
            </label>

            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg p-3 outline-none focus:border-amber-400"
              placeholder="Enter song title"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Artist *
            </label>

            <input
              required
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg p-3 outline-none focus:border-amber-400"
              placeholder="Enter artist name"
            />
          </div>

          <div>
            <label className="block text-sm mb-2">
              Album Name *
            </label>

            <input
              required
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg p-3 outline-none focus:border-amber-400"
              placeholder="Enter album name"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            <div>
              <label className="block text-sm mb-2">
                Release Year
              </label>

              <input
                type="number"
                min="1"
                max="2100"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg p-3 outline-none focus:border-amber-400"
                placeholder="2026"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Genre
              </label>

              <input
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-black border border-white/15 rounded-lg p-3 outline-none focus:border-amber-400"
                placeholder="Rock, Jazz, Pop..."
              />
            </div>

          </div>

          <div>
            <label className="block text-sm mb-2">
              MP3 Audio File *
            </label>

            <input
              required
              type="file"
              accept=".mp3,audio/mpeg"
              onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-white/70 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:text-black"
            />

            {audioFile && (
              <p className="text-xs text-white/50 mt-2">
                Selected: {audioFile.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm mb-2">
              Album Artwork *
            </label>

            <input
              required
              type="file"
              accept="image/*"
              onChange={(e) => setArtworkFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm text-white/70 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-500 file:px-4 file:py-2 file:text-black"
            />

            {artworkFile && (
              <p className="text-xs text-white/50 mt-2">
                Selected: {artworkFile.name}
              </p>
            )}
          </div>

          {error && (
            <p className="text-sm text-red-400">
              {error}
            </p>
          )}

          {message && (
            <p className="text-sm text-green-400">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={uploading || songCount >= 10}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-semibold rounded-lg py-4 transition"
          >
            {uploading
              ? 'Uploading...'
              : songCount >= 10
                ? 'Library Full'
                : 'Upload Song'}
          </button>

        </form>
      </div>
    </main>
  )
}
