import { useEffect, useState } from 'react'
import styles from '../styles/StickyNav.module.css'

const sections = ['intro', 'work', 'education', 'blog', 'contact']

export default function StickyNav() {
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
    <nav className={styles.stickyWrap} aria-label="Page sections">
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
