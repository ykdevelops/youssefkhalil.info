import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import Crystal from './Crystal'

const Globe = dynamic(() => import('./GlobeBackground'), { ssr: false })
const Motion = createContext(false)

export function useMotionEnabled() {
  return useContext(Motion)
}

export function MotionProvider({ children }) {
  const { pathname } = useRouter()
  const [reduced, setReduced] = useState(true)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return (
    <Motion.Provider value={!reduced && !paused}>
      {pathname === '/' ? (
        <Crystal paused={paused} reduced={reduced} />
      ) : (
        <Globe paused={paused || reduced} />
      )}
      <div data-paused={paused || reduced}>
        {children}
        {!reduced && (
          <button className="motion-toggle" type="button"
            aria-label={paused ? 'Play animations' : 'Pause animations'}
            title={paused ? 'Play animations' : 'Pause animations'}
            onClick={() => setPaused(!paused)}>
            <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
          </button>
        )}
      </div>
    </Motion.Provider>
  )
}

export function Artwork({ name, className }) {
  const enabled = useContext(Motion)
  const ref = useRef(null)
  const [variant, setVariant] = useState(null)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      const small = entry.boundingClientRect.width <= 360
      setVariant(entry.isIntersecting ? (small ? '-small' : '') : null)
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <Image ref={ref} className={className} width={600} height={600} alt=""
      src={`/${name}${enabled && variant !== null ? variant : '-still'}.webp`}
      priority={name === 'intro'} unoptimized />
  )
}
