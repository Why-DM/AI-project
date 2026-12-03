
'use client'

import { useEffect, useState } from 'react'
import MaestroCursor from '../../components/MaestroCursor'
import DigitalPlayer from '../../components/players/DigitalPlayer'

export default function DigitalPage() {
  const [theme, setTheme] = useState('vintage')

  useEffect(() => {
    const savedTheme = localStorage.getItem('why-dm-theme')

    if (savedTheme) {
      setTheme(savedTheme)
    }
  }, [])

  return (
    <>
      <MaestroCursor theme={theme} mode="digital" />
      <DigitalPlayer theme={theme} />
    </>
  )
}
