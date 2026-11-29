import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, Clock, MapPin } from 'lucide-react'
import { clusterDataService } from '../../services/clusterDataService.js'
import { useLive } from '../../hooks/useLive.js'
import { eventStart } from '../../lib/eventStart.js'
import { isPast, nextEvent } from '../../lib/nextEvent.js'
import { useClock, useNow } from '../../hooks/useClock.js'
import QuietState from './QuietState.jsx'
import Ticker from '../ui/Clock.jsx'
import { Corners, DotWave, Eyebrow } from '../ui/Brand.jsx'

export default function SpotlightSection() {
  // nextEvent, not getSpotlightEvent: a finished spotlight would otherwise sit here counting 00:00:00.
  const events = useLive('cluster_events_updated', () => clusterDataService.getEvents())
  const now = new Date(useNow(60000)) // re-check each minute so a tab left open moves on when an event starts or ends
  const event = nextEvent(events, now)
  if (event) return <Spotlight event={event} />
  const past = events.filter((e) => isPast(e, now))
  if (!past.length) return null
  return (
    <section id="events" aria-labelledby="quiet-heading" data-section="between-events" className="px-4 sm:px-8 lg:px-20 pb-32">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex flex-col gap-4 max-w-[680px]">
            <Eyebrow>Between events</Eyebrow>
            <h2 id="quiet-heading" data-build className="heading-2">Nothing on the<br />calendar. Yet.</h2>
          </div>
          <Link to="/events" className="btn btn-ghost self-start sm:self-auto">All events</Link>
        </div>
        <QuietState past={past} />
      </div>
    </section>
  )
}

function Spotlight({ event }) {
  const start = eventStart(event)
  const parts = useClock(start.getTime()) // re-renders every second, so `live` flips the moment it starts
  const live = start <= Date.now()
  const day = start.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'long' })

  return (
    <section id="events" aria-labelledby="spotlight-heading" data-section="spotlight" className="px-4 sm:px-8 lg:px-20 pb-32">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex flex-col gap-4 max-w-[680px]">
            <Eyebrow>{live ? 'On now' : 'Next up'}</Eyebrow>
            <h2 id="spotlight-heading" data-build className="heading-2">{live ? <>It's happening<br />right now</> : <>The next one is<br />already on the calendar</>}</h2>
          </div>
          <Link to="/events" className="btn btn-ghost self-start sm:self-auto">All events</Link>
        </div>

        <article data-build="fade" className="reveal grid lg:grid-cols-2 overflow-hidden rounded-3xl border border-line bg-cream">
          <div className="relative overflow-hidden bg-black text-white p-8 sm:p-12 flex flex-col justify-between gap-12 min-h-[420px]">
            <DotWave className="bottom-0 h-48 opacity-50" single />
            <Corners size="w-5 h-5" inset="top-6 left-6 right-6 bottom-6" className="border-white/80" />
            <div className="relative flex flex-col gap-4">
              <p className="caption-3 text-lime">{event.type || 'Event'}</p>
              <h3 className="heading-3">{event.title}</h3>
              <p className="body-3 text-soft max-w-sm line-clamp-3">{event.summary}</p>
            </div>
            {live ? (
              <p className="relative heading-2 text-lime flex items-center gap-4"><span aria-hidden="true" className="w-4 h-4 rounded-full bg-lime animate-pulse" />Happening now</p>
            ) : (
              <Ticker parts={parts} label={`Starts ${day}`} roll />
            )}
          </div>

          <div className="p-8 sm:p-12 flex flex-col justify-between gap-12">
            <ul className="flex flex-col gap-6">
              <li className="title-3 flex items-center gap-3"><Calendar className="w-5 h-5 shrink-0" />{day}</li>
              {event.time && <li className="title-3 flex items-center gap-3"><Clock className="w-5 h-5 shrink-0" />{event.time}</li>}
              {event.location && <li className="title-3 flex items-center gap-3"><MapPin className="w-5 h-5 shrink-0" />{event.location}</li>}
            </ul>
            <div className="flex flex-col items-start gap-4">
              {event.registrationUrl && !live && (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="registration"
                  data-track-slug={event.slug}
                  className="btn btn-black"
                >
                  Save your spot <ArrowRight className="w-5 h-5" />
                </a>
              )}
              <Link to="/join" className="body-6 text-graphite hover:text-black">Want to run the next one? Join the crew</Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
