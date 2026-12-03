import { eventStart } from './eventStart.js'

const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// ponytail: events have no end time, so each is assumed to run 4 hours. Add an end_time column for longer ones.
const RUNS_MS = 4 * 3600000

// Past once it has finished. Missing or unparseable dates (NaN) count as past, so they never get announced.
export const isPast = (e, now = new Date()) => !(e?.date && eventStart(e).getTime() + RUNS_MS > now)

// Event to announce, among those that haven't finished: one running right now, else the spotlight, else the soonest.
export function nextEvent(events, now = new Date()) {
  const upcoming = events
    .filter((e) => !isPast(e, now))
    .sort((a, b) => eventStart(a) - eventStart(b))
  const live = upcoming[0] && eventStart(upcoming[0]) <= now ? upcoming[0] : null
  return live || upcoming.find((e) => e.isSpotlight) || upcoming[0] || null
}

export function untilLabel(start, now = new Date()) {
  if (start <= now) return 'happening now'
  const days = Math.round((day(start) - day(now)) / 86400000)
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`
}
