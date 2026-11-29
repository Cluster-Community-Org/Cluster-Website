import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Image as ImageIcon } from 'lucide-react'
import { eventStart } from '../../lib/eventStart.js'
import { useClock } from '../../hooks/useClock.js'
import Clock from '../ui/Clock.jsx'

// Restlessness meter: days since the last event -> how loud the bar gets.
const MOOD = [[7, 'fresh'], [14, 'getting restless'], [30, 'too quiet'], [Infinity, 'someone book a room']]
const TILT = ['-rotate-6', 'rotate-3', '-rotate-2', 'rotate-6']

// Shown when nothing is upcoming: time since the last event counts up, next to a stack of its photos.
export default function QuietState({ past }) {
  const last = [...past].sort((a, b) => eventStart(b) - eventStart(a))[0]
  const parts = useClock(eventStart(last).getTime(), -1)
  const level = MOOD.findIndex(([d]) => parts[0][1] < d)
  const photos = (last.gallery || []).slice(0, 4)
  const [top, setTop] = useState(0)

  return (
    <article data-build="fade" className={`reveal grid overflow-hidden rounded-3xl bg-black text-white ${photos.length ? 'lg:grid-cols-2' : ''}`}>
      <div className="p-8 sm:p-12 flex flex-col justify-between gap-10 min-h-[420px]">
        <div className="flex flex-col gap-4">
          <p className="caption-3 text-lime">Since event #{String(past.length).padStart(3, '0')} · {last.title}</p>
          <h3 className="heading-3 max-w-[18ch]">It has been this long since we last built together.</h3>
        </div>
        <Clock parts={parts} label={`Time since ${last.title}`} />
        <div className="pt-6 border-t border-char-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 caption-3 text-mute" aria-label={`Restlessness: ${MOOD[level][1]}`}>
            <span className="flex gap-1.5">{MOOD.map((_, i) => <i key={i} className={`block w-7 h-1.5 rounded-full ${i <= level ? 'bg-lime' : 'bg-char-3'}`} />)}</span>
            <span className="whitespace-nowrap">{MOOD[level][1]}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/join" className="btn btn-lime">Apply to join <ArrowRight className="w-5 h-5" /></Link>
            {photos.length > 0 && <Link to="/events?tab=past" className="btn btn-ghost-dark"><ImageIcon className="w-5 h-5" />All photos</Link>}
          </div>
        </div>
      </div>

      {photos.length > 0 && (
        <button type="button" onClick={() => setTop((t) => (t + 1) % photos.length)} aria-label="Shuffle photos" className="relative min-h-[360px] grid place-items-center bg-char-1 overflow-hidden">
          {photos.map((src, i) => {
            const k = (i - top + photos.length) % photos.length // 0 = on top
            return (
              <img key={src} src={src} alt="" loading="lazy" style={{ zIndex: photos.length - k }}
                className={`absolute w-[70%] max-w-[360px] aspect-[3/2] object-cover rounded-md border-[10px] border-b-[28px] border-white shadow-2xl transition-transform duration-500 ${TILT[k]} ${k ? 'scale-95' : ''}`} />
            )
          })}
          <span className="absolute bottom-4 caption-3 text-mute">Tap to shuffle</span>
        </button>
      )}
    </article>
  )
}
