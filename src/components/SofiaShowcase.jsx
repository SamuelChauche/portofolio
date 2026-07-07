import { useEffect, useRef, useState } from 'react'
import './SofiaShowcase.css'
import demo from '../assets/sofia/sofia-demo.mp4'
import poster from '../assets/sofia/poster.png'

// Every screenshot dropped into src/assets/sofia/shots/ shows up automatically,
// sorted by filename. Prefix a number to control the order.
const shotModules = import.meta.glob('../assets/sofia/shots/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
})
const shotItems = Object.keys(shotModules)
  .sort()
  .map((path) => ({
    id: path,
    type: 'image',
    src: shotModules[path],
    alt: 'Sofia Explorer screenshot',
  }))

// The video is the first item (its poster is the thumbnail); the shots follow.
const items = [
  { id: 'demo', type: 'video', src: demo, poster, alt: 'Sofia landing, in motion' },
  ...shotItems,
]

function SofiaShowcase() {
  const videoRef = useRef(null)
  const [activeId, setActiveId] = useState(items[0].id)
  const activeIndex = Math.max(0, items.findIndex((it) => it.id === activeId))
  const active = items[activeIndex]
  const go = (delta) => setActiveId(items[(activeIndex + delta + items.length) % items.length].id)

  // Autoplay the video whenever it is the one on stage.
  useEffect(() => {
    if (active.type !== 'video') return
    const v = videoRef.current
    if (!v) return
    v.muted = true
    const p = v.play()
    if (p && p.catch) p.catch(() => {})
  }, [activeId, active.type])

  return (
    <section id="videos" className="sofia">
      <div className="sofia__inner">
        <span className="label sofia__label">Sofia, live product</span>

        <div className="sofia__stage">
          {active.type === 'video' ? (
            <video
              ref={videoRef}
              className="sofia__media"
              src={active.src}
              poster={active.poster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
          ) : (
            <img className="sofia__media" src={active.src} alt={active.alt} />
          )}

          <button
            type="button"
            className="sofia__arrow sofia__arrow--prev"
            onClick={(e) => { e.stopPropagation(); go(-1) }}
            aria-label="Previous"
          >
            ‹
          </button>
          <button
            type="button"
            className="sofia__arrow sofia__arrow--next"
            onClick={(e) => { e.stopPropagation(); go(1) }}
            aria-label="Next"
          >
            ›
          </button>
        </div>

        <ul className="sofia__thumbs">
          {items.map((it) => (
            <li key={it.id}>
              <button
                type="button"
                className={`sofia__thumb${it.id === activeId ? ' is-active' : ''}`}
                onClick={(e) => { e.stopPropagation(); setActiveId(it.id) }}
                aria-label={`Show ${it.alt}`}
                aria-pressed={it.id === activeId}
              >
                <img src={it.type === 'video' ? it.poster : it.src} alt={it.alt} loading="lazy" />
                {it.type === 'video' && <span className="sofia__playbadge" aria-hidden="true">▶</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default SofiaShowcase
