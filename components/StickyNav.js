import { useEffect, useState } from 'react'
import styles from '../styles/StickyNav.module.css'

const sections = ['intro', 'education', 'work', 'blog', 'contact']

export default function StickyNav() {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 1023px)')
    let timer
    const reveal = () => {
      clearTimeout(timer)
      setIdle(false)
      if (mobile.matches && window.scrollY > 0) {
        timer = setTimeout(() => setIdle(true), 2500)
      }
    }
    reveal()
    mobile.addEventListener('change', reveal)
    window.addEventListener('scroll', reveal, { passive: true })
    return () => {
      clearTimeout(timer)
      mobile.removeEventListener('change', reveal)
      window.removeEventListener('scroll', reveal)
    }
  }, [])

  const [active, setActive] = useState('intro')

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id)
      }
    }, { rootMargin: '-35% 0px -55% 0px' })
    sections.forEach(id => observer.observe(document.getElementById(id)))
    return () => observer.disconnect()
  }, [])

  return (
    <nav className={styles.stickyWrap} data-idle={idle} aria-label="Page sections">
      <div className={styles.inner}>
        {sections.map(id => (
          <a key={id} href={`#${id}`} className={styles.navLink}
            aria-current={active === id ? 'location' : undefined}>
            {id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
      </div>
    </nav>
  )
}
