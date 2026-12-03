import { BookOpen, Box, Compass, Github, Layers, Presentation, Terminal, Users, Zap } from 'lucide-react'
import { DotWave, Eyebrow, PixelCluster, TONES } from '../ui/Brand.jsx'
import { clusterDataService } from '../../services/clusterDataService.js'
import { useLive } from '../../hooks/useLive.js'
import { eventStart } from '../../lib/eventStart.js'
import { isPast } from '../../lib/nextEvent.js'

// Cover photo of the latest past event that has one; the old icon art until the first gallery exists.
function CommunityVisual() {
  const e = useLive('cluster_events_updated', () =>
    clusterDataService.getEvents().filter((ev) => ev.gallery?.length && isPast(ev)).sort((a, b) => eventStart(b) - eventStart(a))[0])
  return (
    <div className="relative overflow-hidden rounded-2xl bg-black min-h-[360px] flex items-center justify-center text-lime">
      {e ? <>
        <img src={e.gallery[0]} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
        <span className="absolute left-4 bottom-4 caption-3 rounded-full bg-black text-lime px-3 py-2">
          {e.title} · {eventStart(e).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
        </span>
      </> : <>
        <DotWave className="bottom-0 h-48" single />
        <Users className="relative w-28 h-28" strokeWidth={1.2} />
      </>}
    </div>
  )
}

// GitHub-style contribution grid: 26 weeks x 7 days, fixed pseudo-random levels (no hydration drift), skewed green.
const LEVELS = ['bg-char-3', 'bg-lime/25', 'bg-lime/50', 'bg-lime/75', 'bg-lime']
const GRID = Array.from({ length: 26 * 7 }, (_, i) => {
  const n = (i * 37 + (i >> 3) * 11) % 13
  return n < 1 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4
})
const TILES = [
  [BookOpen, 'Paper club', 'Read one, argue about it', false],
  [Zap, 'Hack nights', 'Build until something works', true],
  [Box, 'Build sprints', 'Short sprint, one shipped thing', true],
  [Presentation, 'Showcases', 'Demo what you made', false],
]

const CARDS = [
  {
    tone: 'light', label: 'Community', Icon: Users, title: 'People who get it',
    body: 'Weekly sessions with students who would rather build something than scroll. Most of them end with someone starting a project.',
    visual: <CommunityVisual />,
  },
  {
    tone: 'dark', label: 'Build', Icon: Layers, title: 'Real projects under your name',
    body: "Join a circle, pick a project, ship it. Code and demos go on GitHub under your name, not the club's.",
    visual: (
      <div className="rounded-2xl border border-char-2 bg-char-1 min-h-[360px] p-6 flex flex-col justify-center gap-4">
        <div className="flex items-center gap-2 text-white">
          <Github aria-hidden="true" className="w-5 h-5" />
          <span className="title-4 font-mono">github.com/you</span>
        </div>
        <div className="grid grid-flow-col grid-rows-7 gap-1" style={{ gridTemplateColumns: 'repeat(26, 1fr)' }}>
          {GRID.map((l, i) => <span key={i} className={`aspect-square rounded-[3px] ${LEVELS[l]}`} />)}
        </div>
        <div className="flex items-center justify-between caption-5 text-mute">
          <span>Shipped under your name</span>
          <span className="flex items-center gap-1">Less {LEVELS.map(c => <span key={c} className={`w-3 h-3 rounded-[3px] ${c}`} />)} More</span>
        </div>
      </div>
    ),
  },
  {
    tone: 'lime', label: 'Compute', Icon: Terminal, title: 'Hands on compute',
    body: 'Sessions on systems, GPUs and ML pipelines at Galgotias University, run by members who have already done it once and want you to skip their mistakes.',
    visual: (
      <div className="overflow-hidden rounded-2xl bg-black text-white font-mono text-sm">
        <img src="/events/10-agents-1-human/06-audience.webp" alt="" loading="lazy" className="w-full aspect-[16/9] object-cover" />
        <div className="p-8 flex flex-col gap-2">
          <p className="text-lime pb-2">you@dgx-h200 ~</p>
          <p className="text-mute">$ git clone the-project-you-joined</p>
          <p>$ pip install -r requirements.txt</p>
          <p className="text-lime">$ python train.py --epochs 12 <span className="tick">▍</span></p>
        </div>
      </div>
    ),
  },
  {
    tone: 'light', label: 'Explore', Icon: Compass, title: 'A semester ahead of the syllabus',
    body: "Paper reading groups, hack nights and build sprints on what is next, not what was on last year's exam.",
    visual: (
      <div className="grid grid-cols-2 gap-3 min-h-[360px]">
        {TILES.map(([Icon, title, sub, dark]) => (
          <div key={title} className={`rounded-2xl p-6 flex flex-col justify-between ${dark ? 'bg-black text-white' : 'bg-paper border border-line'}`}>
            <Icon className={`w-7 h-7 ${dark ? 'text-lime' : ''}`} />
            <div>
              <p className="title-3">{title}</p>
              <p className={`body-6 ${dark ? 'text-mute' : 'text-graphite'}`}>{sub}</p>
            </div>
          </div>
        ))}
      </div>
    ),
  },
]

export default function WhyJoinSection() {
  return (
    <section aria-labelledby="why-heading" data-section="why" className="relative px-4 sm:px-8 lg:px-20 pt-24 sm:pt-32 pb-32">
      <PixelCluster className="w-24 h-24 right-32 -top-16" />
      <div className="max-w-7xl mx-auto flex flex-col gap-12 lg:gap-16">
        <div className="reveal flex flex-col items-center text-center gap-4">
          <h2 id="why-heading" className="heading-1">Why join Cluster</h2>
          <p className="title-2 text-graphite">Not a club you list on a résumé and forget.</p>
        </div>

        <div className="flex flex-col gap-6 pb-24">
          {CARDS.map(({ tone, label, Icon, title, body, visual }, i) => {
            const t = TONES[tone]
            return (
              <article
                key={title}
                className={`stack-card grid lg:grid-cols-2 gap-8 lg:gap-16 items-center rounded-3xl border p-6 sm:p-10 lg:p-16 lg:min-h-[520px] ${t.card}`}
                style={{ top: 96 + i * 24 }}
              >
                <div className="flex flex-col gap-6">
                  <span className={`lg:hidden w-12 h-12 rounded-lg bg-black text-lime flex items-center justify-center ${tone === 'dark' ? 'border border-char-3' : ''}`}>
                    <Icon className="w-6 h-6" />
                  </span>
                  <Eyebrow className={`${t.eyebrow} tabular-nums`} square={t.sq}>0{i + 1} / 04 · {label}</Eyebrow>
                  <h3 className="heading-2">{title}</h3>
                  <p className={`title-2 max-w-md ${t.body}`}>{body}</p>
                </div>
                <div className="hidden lg:block" aria-hidden="true">{visual}</div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
