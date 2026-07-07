import { useState } from 'react'
import './Hero.css'

// The title click randomises the hero colour; the typeface is global (any
// click anywhere restyles it, see App).
const COLORS = [
  { bg: '#faf9f6', fg: '#111111' },
  { bg: '#1a4bff', fg: '#ffffff' },
  { bg: '#111111', fg: '#f8f5d1' },
  { bg: '#e5392b', fg: '#ffffff' },
  { bg: '#f8f5d1', fg: '#1a4bff' },
  { bg: '#0e9e6a', fg: '#ffffff' },
  { bg: '#ec4899', fg: '#111111' },
  { bg: '#ffc400', fg: '#111111' },
  { bg: '#312e81', fg: '#ffffff' },
]

function Hero() {
  const [colorI, setColorI] = useState(0)
  const { bg, fg } = COLORS[colorI]

  const cycle = () => {
    setColorI((prev) => {
      if (COLORS.length < 2) return prev
      let next = Math.floor(Math.random() * COLORS.length)
      while (next === prev) next = Math.floor(Math.random() * COLORS.length)
      return next
    })
  }

  return (
    <section id="top" className="hero field" style={{ background: bg, color: fg }}>
      <span className="hero__kicker label">AI product engineer, portfolio 2026</span>

      <h1 className="hero__lockup">
        <button
          type="button"
          className="hero__cycle"
          onClick={cycle}
          aria-label="Passive Records. Click to restyle the title."
        >
          Passive<br />Records
        </button>
      </h1>

      <p className="hero__tagline">
        I build <em>AI products</em> grounded in real, verifiable human context,
        from the LLM agent to the interface around it.
      </p>
    </section>
  )
}

export default Hero
