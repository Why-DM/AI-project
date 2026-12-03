
'use client'

import { useEffect, useRef, useState } from 'react'
import { useAudio } from '../context/AudioContext'

type Props = {
  theme: string
  mode: string
}

type Position = {
  x: number
  y: number
  angle: number
}

const themeSymbols: Record<string, string[]> = {
  vintage: ['♪', '♫', '✦', '♬'],
  modern: ['·', '○', '◦', '♪'],
  premium: ['✧', '◌', '◇', '♪'],
  industrial: ['+', '▪', '×', '♪'],
  fantasy: ['✧', '✦', '☾', '♫'],
}

const modeSymbols: Record<string, string[]> = {
  cassette: ['▣', '♫'],
  cd: ['◉', '✧'],
  digital: ['▤', '▪'],
  vinyl: ['◎', '♬'],
  standard: ['♪', '♫'],
}

const orchestraMembers = [
  { symbol: '🎻', name: 'Violin' },
  { symbol: '🎹', name: 'Piano' },
  { symbol: '🎺', name: 'Trumpet' },
  { symbol: '🎻', name: 'Cello' },
  { symbol: '🥁', name: 'Percussion' },
  { symbol: '🎷', name: 'Saxophone' },
]

function MaestroAvatar({
  theme,
  angle,
}: {
  theme: string
  angle: number
}) {
  const baton = (
    <g
      className="maestro-baton"
      style={{ transform: `rotate(${angle + 55}deg)` }}
    >
      <path
        d="M91 43 L104 8"
        stroke="var(--maestro-baton)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="104" cy="8" r="3.5" fill="var(--maestro-baton)" />
    </g>
  )

  const designs: Record<string, React.ReactNode> = {
    vintage: (
      <>
        {/* Classic conductor coat */}
        <path d="M42 94 L35 115 M65 94 L73 115" stroke="#29221e" strokeWidth="9" strokeLinecap="round" />
        <path d="M29 116 L40 116 M68 116 L80 116" stroke="#4a3024" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 48 Q53 39 72 48 L82 99 Q54 108 25 99 Z" fill="#543b2c" stroke="#c49b62" strokeWidth="2" />
        <path d="M46 47 L55 62 L64 47 L60 91 L49 91 Z" fill="#e8dfc8" />
        <path d="M50 59 L55 66 L60 59 L58 74 L52 74 Z" fill="#9b7950" />
        <path d="M35 55 L18 77 L26 83" stroke="#543b2c" strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M72 54 L91 43" stroke="#543b2c" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="43" r="5" fill="#e8bb91" />
        {baton}
        <rect x="47" y="34" width="16" height="16" rx="5" fill="#e8bb91" />
        <circle cx="55" cy="27" r="19" fill="#e8bb91" stroke="#a96e4d" />
        <path d="M36 27 Q33 5 57 6 Q77 7 75 29 Q66 15 54 19 Q43 17 36 27" fill="#4b3025" />
        <path d="M46 35 Q55 31 64 35 Q62 45 55 43 Q48 43 46 35" fill="#60402d" />
        <circle cx="48" cy="28" r="1.8" fill="#30231c" />
        <circle cx="62" cy="28" r="1.8" fill="#30231c" />
        <path d="M34 15 Q54 -1 76 15 L74 20 L35 20 Z" fill="#28211e" stroke="#c49b62" />
        <path d="M29 19 Q55 15 80 19 L79 25 Q54 22 30 25 Z" fill="#28211e" stroke="#c49b62" />
        <path d="M38 18 L72 18" stroke="#c49b62" strokeWidth="2" />
      </>
    ),

    modern: (
      <>
        {/* Futuristic conductor */}
        <path d="M42 94 L38 116 M65 94 L70 116" stroke="#a8dce8" strokeWidth="9" strokeLinecap="round" />
        <path d="M30 116 L43 116 M65 116 L78 116" stroke="#172b3b" strokeWidth="7" strokeLinecap="round" />
        <path d="M33 49 L73 49 L82 99 L25 99 Z" fill="#263f52" stroke="#75d9ef" strokeWidth="2" />
        <path d="M47 49 L55 61 L63 49 L59 93 L51 93 Z" fill="#d9f5fa" />
        <path d="M55 62 L55 94" stroke="#36b8d2" strokeWidth="2" />
        <path d="M34 55 L18 77 L26 83" stroke="#263f52" strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M72 54 L91 43" stroke="#263f52" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="43" r="5" fill="#e8bb91" />
        {baton}
        <rect x="47" y="34" width="16" height="16" rx="5" fill="#e8bb91" />
        <path d="M37 26 Q36 7 55 7 Q75 7 74 27 L69 39 L41 39 Z" fill="#172c3c" stroke="#62d7ed" strokeWidth="2" />
        <path d="M38 23 Q55 14 72 23 L70 32 Q55 27 40 32 Z" fill="#66d7e9" />
        <path d="M42 24 L68 24" stroke="#eaffff" strokeWidth="2" />
        <path d="M43 39 L67 39 L62 46 L48 46 Z" fill="#172c3c" />
        <path d="M36 14 L42 5 L48 12 M64 12 L71 5 L76 15" stroke="#62d7ed" strokeWidth="2" fill="none" />
        <circle cx="55" cy="18" r="3" fill="#eaffff" />
        <path d="M32 69 L40 69 M70 69 L78 69" stroke="#62d7ed" strokeWidth="2" />
      </>
    ),

    premium: (
      <>
        {/* Elegant tuxedo maestro */}
        <path d="M42 94 L36 115 M65 94 L72 115" stroke="#242126" strokeWidth="9" strokeLinecap="round" />
        <path d="M29 116 L42 116 M67 116 L80 116" stroke="#151419" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 48 Q53 39 72 48 L82 99 Q54 108 25 99 Z" fill="#17161d" stroke="#c8ad77" strokeWidth="1.8" />
        <path d="M46 47 L55 62 L64 47 L60 91 L49 91 Z" fill="#f3eee4" />
        <path d="M48 48 L55 58 L62 48 L59 67 L55 72 L51 67 Z" fill="#b79a65" />
        <path d="M35 55 L18 77 L26 83" stroke="#17161d" strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M72 54 L91 43" stroke="#17161d" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="43" r="5" fill="#e8bb91" />
        {baton}
        <rect x="47" y="34" width="16" height="16" rx="5" fill="#e8bb91" />
        <circle cx="55" cy="27" r="19" fill="#e8bb91" stroke="#b78e69" />
        <path d="M36 26 Q34 5 56 6 Q76 6 75 27 Q64 17 55 18 Q44 17 36 26" fill="#30252a" />
        <circle cx="48" cy="28" r="1.8" fill="#30231c" />
        <circle cx="62" cy="28" r="1.8" fill="#30231c" />
        <path d="M49 37 Q55 33 61 37" stroke="#493025" strokeWidth="2" fill="none" />
        <circle cx="47" cy="29" r="6" fill="none" stroke="#d5b56f" strokeWidth="1.5" />
        <path d="M53 29 L57 29" stroke="#d5b56f" strokeWidth="1.5" />
        <path d="M34 17 Q55 3 76 17 L73 22 L36 22 Z" fill="#18151a" stroke="#d5b56f" strokeWidth="1.5" />
        <path d="M29 21 Q55 17 80 21 L79 26 Q54 23 30 26 Z" fill="#18151a" stroke="#d5b56f" strokeWidth="1.5" />
        <path d="M39 19 L71 19" stroke="#d5b56f" strokeWidth="2" />
        <circle cx="55" cy="20" r="2" fill="#e7d3a1" />
      </>
    ),

    industrial: (
      <>
        {/* Mechanical steampunk conductor */}
        <path d="M42 94 L35 115 M65 94 L73 115" stroke="#55514b" strokeWidth="10" strokeLinecap="round" />
        <path d="M29 116 L42 116 M68 116 L81 116" stroke="#252525" strokeWidth="8" strokeLinecap="round" />
        <path d="M34 48 L72 48 L82 99 L25 99 Z" fill="#383a38" stroke="#b77b3f" strokeWidth="2" />
        <path d="M46 48 L55 62 L64 48 L60 91 L49 91 Z" fill="#c4b99e" />
        <path d="M55 62 L55 92" stroke="#b77b3f" strokeWidth="2" />
        <circle cx="55" cy="76" r="4" fill="#b77b3f" />
        <path d="M35 55 L18 77 L26 83" stroke="#383a38" strokeWidth="11" strokeLinecap="round" fill="none" />
        <path d="M72 54 L91 43" stroke="#383a38" strokeWidth="11" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="43" r="5" fill="#d7a16d" />
        {baton}
        <rect x="47" y="34" width="16" height="16" rx="4" fill="#d7a16d" />
        <circle cx="55" cy="27" r="19" fill="#d7a16d" stroke="#805633" strokeWidth="2" />
        <path d="M36 27 Q34 6 56 7 Q76 7 75 27 L69 33 L41 33 Z" fill="#343431" />
        <rect x="39" y="23" width="32" height="9" rx="4" fill="#c18a4a" stroke="#694a2b" />
        <path d="M43 27 L67 27" stroke="#f4d69b" strokeWidth="2" />
        <circle cx="48" cy="28" r="2" fill="#171717" />
        <circle cx="62" cy="28" r="2" fill="#171717" />
        <path d="M47 38 L63 38" stroke="#493025" strokeWidth="2" />
        <path d="M34 16 L38 5 L72 5 L76 16 Z" fill="#383a38" stroke="#b77b3f" strokeWidth="2" />
        <path d="M29 19 L80 19 L79 25 L30 25 Z" fill="#252725" stroke="#b77b3f" strokeWidth="2" />
        <circle cx="55" cy="11" r="4" fill="#d99a45" />
        <path d="M36 58 L43 63 M67 63 L76 58" stroke="#d99a45" strokeWidth="2" />
      </>
    ),

    fantasy: (
      <>
        {/* Enchanted wizard conductor */}
        <path d="M42 94 L36 115 M65 94 L73 115" stroke="#30254d" strokeWidth="9" strokeLinecap="round" />
        <path d="M29 116 L42 116 M68 116 L81 116" stroke="#171329" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 48 Q53 39 72 48 L84 101 Q54 110 23 101 Z" fill="#382653" stroke="#b69ae8" strokeWidth="2" />
        <path d="M46 47 L55 62 L64 47 L60 91 L49 91 Z" fill="#e6d9fa" />
        <path d="M55 62 L55 92" stroke="#ad87e7" strokeWidth="2" />
        <path d="M35 55 L18 77 L26 83" stroke="#382653" strokeWidth="10" strokeLinecap="round" fill="none" />
        <path d="M72 54 L91 43" stroke="#382653" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="91" cy="43" r="5" fill="#e8bb91" />
        {baton}
        <rect x="47" y="34" width="16" height="16" rx="5" fill="#e8bb91" />
        <circle cx="55" cy="27" r="19" fill="#e8bb91" stroke="#a96e4d" />
        <path d="M36 29 Q34 7 56 7 Q76 7 75 29 L70 39 L40 39 Z" fill="#50365e" />
        <path d="M39 34 Q55 42 71 34 L68 46 Q55 53 42 45 Z" fill="#684a75" />
        <circle cx="48" cy="28" r="1.8" fill="#30231c" />
        <circle cx="62" cy="28" r="1.8" fill="#30231c" />
        <path d="M49 37 Q55 32 61 37 Q55 43 49 37" fill="#493025" />
        <path d="M55 5 L44 22 L66 22 Z" fill="#49305f" stroke="#b69ae8" strokeWidth="1.5" />
        <path d="M44 22 Q55 17 67 22 L74 27 Q55 31 36 27 Z" fill="#49305f" stroke="#b69ae8" strokeWidth="1.5" />
        <path d="M55 8 L55 18" stroke="#f1d78b" strokeWidth="2" />
        <path d="M40 62 L44 68 L40 74 L46 74" fill="none" stroke="#d8b9ff" strokeWidth="2" />
        <path d="M69 81 L73 87 L69 93" fill="none" stroke="#d8b9ff" strokeWidth="2" />
      </>
    ),
  }

  return (
    <svg
      className="maestro-person"
      viewBox="0 0 110 130"
      width="92"
      height="110"
    >
      <ellipse cx="53" cy="119" rx="27" ry="5" fill="#000" opacity=".2" />
      {designs[theme] || designs.vintage}
    </svg>
  )
}

export default function MaestroCursor({ theme, mode }: Props) {
  const { isPlaying } = useAudio()

  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const previousPointer = useRef({ x: -100, y: -100 })

  const [position, setPosition] = useState<Position>({
    x: -100,
    y: -100,
    angle: 0,
  })

  const [visible, setVisible] = useState(false)
  const [idlePerformance, setIdlePerformance] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [clicking, setClicking] = useState(false)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const checkScreen = () => {
      setEnabled(window.innerWidth > 768)
    }

    checkScreen()
    window.addEventListener('resize', checkScreen)

    return () => window.removeEventListener('resize', checkScreen)
  }, [])

  useEffect(() => {
    if (!enabled) return

    const startIdleTimer = () => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current)
      }

      idleTimer.current = setTimeout(() => {
        setIdlePerformance(true)
        setVisible(false)
      }, 120000)
    }

    const handleMove = (event: PointerEvent) => {
      const dx = event.clientX - previousPointer.current.x
      const dy = event.clientY - previousPointer.current.y

      const angle =
        Math.abs(dx) + Math.abs(dy) > 1
          ? Math.atan2(dy, dx) * (180 / Math.PI)
          : 0

      previousPointer.current = {
        x: event.clientX,
        y: event.clientY,
      }

      setPosition({
        x: event.clientX,
        y: event.clientY,
        angle,
      })

      setVisible(true)
      setIdlePerformance(false)

      const element = event.target as HTMLElement | null

      setHovering(
        !!element?.closest('button, a, input, select, textarea')
      )

      startIdleTimer()
    }

    const handleLeave = () => {
      setVisible(false)
    }

    const handleClick = () => {
      setClicking(true)

      if (clickTimer.current) {
        clearTimeout(clickTimer.current)
      }

      clickTimer.current = setTimeout(() => {
        setClicking(false)
      }, 220)
    }

    startIdleTimer()

    window.addEventListener('pointermove', handleMove)
    document.addEventListener('pointerleave', handleLeave)
    window.addEventListener('click', handleClick)

    return () => {
      if (idleTimer.current) clearTimeout(idleTimer.current)
      if (clickTimer.current) clearTimeout(clickTimer.current)

      window.removeEventListener('pointermove', handleMove)
      document.removeEventListener('pointerleave', handleLeave)
      window.removeEventListener('click', handleClick)
    }
  }, [enabled])

  if (!enabled) return null

  const symbols = [
    ...(themeSymbols[theme] || themeSymbols.vintage),
    ...(modeSymbols[mode] || modeSymbols.standard),
  ]

  const conductorX = idlePerformance
    ? window.innerWidth / 2
    : position.x - 35

  const conductorY = idlePerformance
    ? window.innerHeight - 125
    : position.y - 45

  return (
    <div
      className={`maestro-system maestro-theme-${theme} maestro-mode-${mode} ${
        idlePerformance ? 'maestro-idle-performance' : ''
      }`}
      aria-hidden="true"
    >
      {!idlePerformance && visible && (
        <div
          className="maestro-follow-effects"
          style={{
            left: position.x,
            top: position.y,
          }}
        >
          {symbols.map((symbol, index) => (
            <span
              key={`${symbol}-${index}`}
              className={`maestro-particle maestro-particle-${index}`}
            >
              {symbol}
            </span>
          ))}
        </div>
      )}

      {idlePerformance && (
        <div className="maestro-orchestra-stage">
          <div className="maestro-stage-title">
            <span>♫</span>
            THE WHY_DM MINIATURE SYMPHONY
            <span>♫</span>
          </div>

          <div className="maestro-orchestra">
            {orchestraMembers.map((member, index) => (
              <div
                key={member.name}
                className={`maestro-musician musician-${index}`}
              >
                <span className="musician-instrument">
                  {member.symbol}
                </span>
                <span className="musician-name">
                  {member.name}
                </span>
              </div>
            ))}
          </div>

          <div className="maestro-stage-floor" />
        </div>
      )}

      {(visible || idlePerformance) && (
        <div
          className={`maestro-character ${
            hovering ? 'maestro-hovering' : ''
          } ${clicking ? 'maestro-clicking' : ''} ${
            isPlaying || idlePerformance
              ? 'maestro-conducting'
              : 'maestro-resting'
          }`}
          style={{
            left: conductorX,
            top: conductorY,
          }}
        >
          <div className="maestro-speech">
            {idlePerformance ? 'Maestro conducting!' : '♫'}
          </div>

          <MaestroAvatar theme={theme} angle={position.angle} />

          <div className="maestro-character-label">
            MAESTRO
          </div>
        </div>
      )}
    </div>
  )
}
