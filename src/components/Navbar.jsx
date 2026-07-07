import { useState, useEffect } from 'react'
import SoundToggle from './SoundToggle'
import './Navbar.css'

function Navbar({ onChat }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`}>
        <a href="#top" className="navbar__brand label">© passive-records.box</a>
        <SoundToggle />
      </nav>

      <button type="button" className="contact-badge" aria-label="Chat with me" onClick={onChat}>
        <span>Chat with</span>
        <span>me ↗</span>
      </button>
    </>
  )
}

export default Navbar
