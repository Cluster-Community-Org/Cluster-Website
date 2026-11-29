import { useMemo, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, Calendar, Image as ImageIcon, MapPin, X } from 'lucide-react'
import { clusterDataService } from '../services/clusterDataService.js'
import { useLive } from '../hooks/useLive.js'
import { PageHeader } from '../components/ui/Brand.jsx'
import { eventStart } from '../lib/eventStart.js'
import { isPast } from '../lib/nextEvent.js'
import QuietState from '../components/sections/QuietState.jsx'

const pill = (on) =>
  `title-4 capitalize rounded-full px-4 py-2 transition-colors duration-300 ${on ? 'bg-black text-white' : 'text-graphite hover:text-black'}`

// Crossfades the swap so cards and the footer don't snap when the list height changes.
const swap = (update) => (document.startViewTransition ? document.startViewTransition(() => flushSync(update)) : update())

export default function EventsPage() {
  const events = useLive('cluster_events_updated', () => clusterDataService.getEvents())
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'past' ? 'past' : 'upcoming'
  const setTab = (t) => setParams(t === 'past' ? { tab: 'past' } : {}, { replace: true })
  const [type, setType] = useState('all')
  const [gallery, setGallery] = useState(null)

  const types = ['all', ...new Set(events.map((e) => e.type).filter(Boolean))]
  const shown = useMemo(
    () => events
      .filter((e) => isPast(e) === (tab === 'past') && (type === 'all' || e.type === type))
      .sort((a, b) => (tab === 'past' ? eventStart(b) - eventStart(a) : eventStart(a) - eventStart(b))),
    [events, tab, type],
  )
  const past = events.filter((e) => isPast(e))
  const quiet = tab === 'upcoming' && past.length > 0 && past.length === events.length

  return (
    <div className="px-4 sm:px-8 lg:px-20 pb-32">
      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <PageHeader eyebrow="Events" title={<>Hackathons, workshops<br />and meetups</>}>
          From 24 hour build sprints to weekly study circles. Most of them are open to every student.
        </PageHeader>

        {events.length > 0 && <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div aria-label="When" className="inline-flex self-start rounded-full border border-line bg-cream p-1">
            {['upcoming', 'past'].map((t) => (
              <button key={t} type="button" aria-pressed={tab === t} onClick={() => swap(() => setTab(t))} className={pill(tab === t)}>
                {t}
              </button>
            ))}
          </div>
          {!quiet && <div className="flex flex-wrap gap-2" aria-label="Filter by type">
            {types.map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => swap(() => setType(t))} className={`${pill(type === t)} border ${type === t ? 'border-black' : 'border-line bg-cream'}`}>
                {t}
              </button>
            ))}
          </div>}
        </div>}

        {quiet ? <QuietState past={past} /> : shown.length === 0 ? (
          <div className="rounded-3xl border border-line bg-cream px-6 py-16 flex flex-col items-center text-center gap-4">
            <Calendar className="w-10 h-10" />
            <h2 className="heading-5">Nothing {tab === 'past' ? 'in the archive' : 'scheduled'} here yet</h2>
            <p className="body-3 text-graphite max-w-sm">
              {tab === 'past' ? 'Past events show up here once they are done.' : 'New sessions get announced here first. Try another filter or apply to join so you hear about them.'}
            </p>
            <Link to="/join" className="btn btn-black">Apply to join <ArrowRight className="w-5 h-5" /></Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 items-start">
            {shown.map((e, i) => (
              <article key={e.slug || e.id} data-impression={'event:' + (e.slug || e.id)} className={`reveal ${i % 2 ? 'reveal-2' : ''} lift rounded-2xl border border-line hover:border-black bg-cream p-6 sm:p-8 flex flex-col gap-6`}>
                {tab === 'past' && e.gallery?.length > 0 && (
                  <button type="button" onClick={() => setGallery(e)} aria-label={`Open photos from ${e.title}`} data-track="gallery_open" data-track-slug={e.slug} className="-mx-6 -mt-6 sm:-mx-8 sm:-mt-8 overflow-hidden rounded-t-2xl">
                    <img src={e.gallery[0]} alt="" loading="lazy" className="w-full aspect-[3/2] object-cover transition-transform duration-700 hover:scale-[1.03]" />
                  </button>
                )}
                <div className="flex items-center justify-between gap-4">
                  <span className="caption-3 rounded-full bg-black text-lime px-3 py-2">{e.type}</span>
                  <span className="title-4 text-graphite flex items-center gap-2"><Calendar className="w-4 h-4" />{e.date}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <h2 className="heading-6">{e.title}</h2>
                  <p className="body-6 text-graphite line-clamp-3">{e.summary}</p>
                </div>
                <div className="mt-auto pt-6 border-t border-line flex items-center justify-between gap-4">
                  <span className="title-4 text-graphite flex items-center gap-2 min-w-0"><MapPin className="w-4 h-4 shrink-0" /><span className="truncate">{e.location}</span></span>
                  {tab === 'upcoming' && e.registrationUrl && (
                    <a
                      href={e.registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-track="registration"
                      data-track-slug={e.slug}
                      className="btn btn-black btn-sm shrink-0"
                    >
                      RSVP <ArrowRight className="w-4 h-4" />
                    </a>
                  )}
                  {tab === 'past' && e.gallery?.length > 0 && (
                    <button type="button" onClick={() => setGallery(e)} data-track="gallery_open" data-track-slug={e.slug} className="btn btn-ghost btn-sm shrink-0"><ImageIcon className="w-4 h-4" />Photos ({e.gallery.length})</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {gallery && (
        // Native modal dialog: Escape, focus trap and inert background come free. Clicks on the backdrop land on the dialog itself.
        <dialog ref={(d) => d && !d.open && d.showModal()} onClose={() => setGallery(null)} onClick={(ev) => ev.target === ev.currentTarget && ev.currentTarget.close()}
          aria-label={`Photos from ${gallery.title}`} className="m-auto w-[calc(100%-2rem)] max-w-5xl rounded-3xl bg-paper p-0 backdrop:bg-black/85 backdrop:backdrop-blur-md">
          <div className="p-6 flex flex-col gap-4">
            <form method="dialog" className="flex items-center justify-between">
              <h2 className="heading-6">{gallery.title}</h2>
              <button aria-label="Close photos" className="p-2 rounded-full hover:bg-black/5"><X className="w-5 h-5" /></button>
            </form>
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 max-h-[75vh] overflow-y-auto">
              {gallery.gallery.map((src, i) => (
                <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                  <img src={src} alt={`${gallery.title}, photo ${i + 1}`} loading="lazy" className="w-full aspect-[3/2] object-cover rounded-xl" />
                </a>
              ))}
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
