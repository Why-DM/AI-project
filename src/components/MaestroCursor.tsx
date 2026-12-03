
'use client'

import { useEffect, useState } from 'react'
import { useAudio } from '../context/AudioContext'

type Props = {
  theme: string
  mode: string
}

const decorations: Record<string, string[]> = {
  vintage: ['♪', '♫', '✦', '♬'],
  modern: ['·', '○', '◦', '♪'],
  premium: ['✧', '◌', '◇', '♪'],
  industrial: ['+', '▪', '×', '♪'],
  fantasy: ['✧', '✦', '☾', '♫'],
}

const modeDecorations: Record<string, string[]> = {
  cassette: ['▣', '♫'],
  cd: ['◉', '✧'],
  digital: ['▤', '▪'],
  vinyl: ['◎', '♬'],
  standard: ['♪', '♫'],
}

export default function MaestroCursor({ theme, mode }: Props) {
  const { isPlaying } = useAudio()

  const [position, setPosition] = useState({
    x: -100,
    y: -100,
    angle: 0,
    visible: false,
    hovering: false,
    clicking: false,
  })

  useEffect(() => {
    let lastX = 0
    let lastY = 0
    let clickTimer: ReturnType<typeof setTimeout>

    const move = (event: PointerEvent) => {
      const dx = event.clientX - lastX
      const dy = event.clientY - lastY

      const angle =
        Math.abs(dx) + Math.abs(dy) > 1
          ? Math.atan2(dy, dx) * (180 / Math.PI)
          : 0

      lastX = event.clientX
      lastY = event.clientY

      setPosition((previous) => ({
        ...previous,
        x: event.clientX,
        y: event.clientY,
        angle,
        visible: true,
        hovering: !!(event.target as HTMLElement)?.closest(
          'button, a, input, select, textarea'
        ),
      }))
    }

    const leave = () => {
      setPosition((previous) => ({ ...previous, visible: false }))
    }

    const click = () => {
      setPosition((previous) => ({ ...previous, clicking: true }))
      clearTimeout(clickTimer)

      clickTimer = setTimeout(() => {
        setPosition((previous) => ({ ...previous, clicking: false }))
      }, 220)
    }

    window.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', leave)
    window.addEventListener('click', click)

    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('click', click)
      clearTimeout(clickTimer)
    }
  }, [])

  const symbols = [
    ...(decorations[theme] || decorations.vintage),
    ...(modeDecorations[mode] || modeDecorations.standard),
  ]

  return (
    <div
      className={`maestro-cursor maestro-${theme} maestro-${mode}`}
      style={{
        left: position.x,
        top: position.y,
        opacity: position.visible ? 1 : 0,
      }}
    >
      <div className="maestro-aura">
        {symbols.map((symbol, index) => (
          <span
            key={index}
            className={`maestro-particle particle-${index}`}
          >
            {symbol}
          </span>
        ))}
      </div>

      <div
        className={`maestro-figure ${
          position.hovering ? 'maestro-hover' : ''
        } ${position.clicking ? 'maestro-click' : ''} ${
          isPlaying ? 'maestro-conducting' : 'maestro-resting'
        }`}
      >
        <svg viewBox="0 0 90 100" width="75" height="84">
          <circle cx="39" cy="25" r="12" fill="currentColor" />

          <path d="M25 19 Q39 4 53 19 Z" fill="var(--maestro-hat)" />
          <rect x="21" y="18" width="36" height="5" rx="2" fill="var(--maestro-hat)" />

          <path d="M26 42 Q39 35 51 42 L57 77 L20 77 Z" fill="var(--maestro-coat)" />

          <path d="M39 42 L39 75 M30 52 L48 52" stroke="var(--maestro-detail)" strokeWidth="2" />

          <path
            d="M27 47 L12 62 L19 69"
            stroke="var(--maestro-coat)"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />

          <path
            className="maestro-arm"
            d="M49 47 L68 35"
            stroke="var(--maestro-coat)"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />

          <g
            style={{
              transformOrigin: '68px 35px',
              transform: `rotate(${position.angle * 0.35}deg)`,
              transition: 'transform 100ms ease-out',
            }}
          >
            <path
              d="M68 35 L84 5"
              stroke="var(--maestro-baton)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="84" cy="5" r="3" fill="var(--maestro-baton)" />
          </g>

          <path
            d="M29 77 L25 91 M47 77 L52 91"
            stroke="currentColor"
            strokeWidth="6"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  )
}
