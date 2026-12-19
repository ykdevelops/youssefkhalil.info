import { useEffect, useState } from 'react'
import '../styles/globals.css'
import { SpeedInsights } from "@vercel/speed-insights/next"
import { Analytics } from '@vercel/analytics/react'
import { MotionProvider } from '../components/Motion'

export default function MyApp({ Component, pageProps }) {
  const [hosted, setHosted] = useState(false)
  useEffect(() => {
    setHosted(!['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname))
  }, [])

  return (
    <>
      <MotionProvider>
        <a className="skip-link" href="#main">Skip to content</a>
        <Component {...pageProps} />
      </MotionProvider>
      {hosted && <Analytics />}
      {hosted && <SpeedInsights />}
    </>
  )
}
