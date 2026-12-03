
'use client'

import { useState } from 'react'
import { useAudio } from '../../context/AudioContext'

type Props = {
  theme: string
}

export default function CDPlayer({ theme }: Props) {
  const { isPlaying, play, pause } = useAudio()

  const [caseOpen, setCaseOpen] = useState(true)
  const [discRemoved, setDiscRemoved] = useState(false)
  const [cleaned, setCleaned] = useState(false)
  const [inserted, setInserted] = useState(false)

  function resetCD() {
    pause()
    setInserted(false)
    setCleaned(false)
    setDiscRemoved(false)
    setCaseOpen(true)
  }

  return (
    <section className={`cd-room cd-${theme}`}>
      <div className="cd-heading">
        <p>PLAYER 02 / DIGITAL OPTICAL AUDIO</p>
        <h2>The CD Room</h2>
        <span>OPEN • REMOVE • CLEAN • PLAY</span>
      </div>

      <div className="cd-case-area">
        <h3>01 — JEWEL CASE</h3>

        <div className="jewel-case">
          <div className="jewel-cover">
            <span>WHY_DM</span>
            <strong>MUSIC COLLECTION</strong>
            <small>COMPACT DISC • DIGITAL AUDIO</small>
          </div>

          {caseOpen && (
            <div className="jewel-disc">
              <div className="disc-hole" />
              <span>WHY_DM</span>
            </div>
          )}
        </div>

        <div className="cd-actions">
          <button onClick={() => setCaseOpen(!caseOpen)}>
            {caseOpen ? 'CLOSE CASE' : 'OPEN CASE'}
          </button>

          <button
            disabled={!caseOpen || discRemoved}
            onClick={() => setDiscRemoved(true)}
          >
            REMOVE CD
          </button>
        </div>
      </div>

      <div className="cd-cleaning-area">
        <h3>02 — DISC PREPARATION</h3>

        <div className={`cleaning-disc ${cleaned ? 'cleaned' : ''}`}>
          <div className="disc-hole" />
          <span>{cleaned ? 'CLEAN' : 'UNCLEANED'}</span>
        </div>

        <p>
          {!discRemoved
            ? 'Remove the CD from its case first.'
            : cleaned
              ? 'Disc ready for insertion.'
              : 'Press the cloth to clean your disc.'}
        </p>

        <button
          disabled={!discRemoved || cleaned}
          onClick={() => setCleaned(true)}
        >
          CLEAN DISC
        </button>
      </div>

      <div className="cd-walkman-area">
        <h3>03 — PORTABLE CD PLAYER</h3>

        <div className="walkman">
          <div className="walkman-screen">
            <span>WHY_DM PLAYER</span>
            <strong>
              {inserted ? (isPlaying ? 'PLAYING' : 'READY') : 'NO DISC'}
            </strong>
            <small>{inserted ? 'TRACK 01' : 'INSERT DISC'}</small>
          </div>

          <div className={`walkman-disc ${isPlaying ? 'cd-spinning' : ''}`}>
            <div className="disc-hole" />
          </div>

          <div className="walkman-controls">
            <button
              disabled={!cleaned || inserted}
              onClick={() => setInserted(true)}
            >
              INSERT CD
            </button>

            <button
              disabled={!inserted}
              onClick={isPlaying ? pause : play}
            >
              {isPlaying ? 'PAUSE' : 'PLAY'}
            </button>

            <button
              disabled={!inserted}
              onClick={() => {
                pause()
                setInserted(false)
              }}
            >
              EJECT
            </button>
          </div>
        </div>
      </div>

      <button className="cd-reset" onClick={resetCD}>
        RESET CD EXPERIENCE
      </button>
    </section>
  )
}
