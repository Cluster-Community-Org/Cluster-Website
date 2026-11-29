import { eventStart } from './eventStart.js'

const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// ponytail: events have no end time, so one counts as past once it has started. Add an end_time column if multi-day events need to stay "upcoming" while running.
export const isPast = (e, now = new Date()) => !e?.date || eventStart(e) <= now

// Event to announce: the spotlight if it's still ahead, else the soonest one that hasn't started.
export function nextEvent(events, now = new Date()) {
  const upcoming = events
    .filter((e) => !isPast(e, now))
    .sort((a, b) => eventStart(a) - eventStart(b))
  return upcoming.find((e) => e.isSpotlight) || upcoming[0] || null
}

export function untilLabel(start, now = new Date()) {
  const days = Math.round((day(start) - day(now)) / 86400000)
  return days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`
}
