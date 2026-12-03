import { useEffect, useState } from 'react'

// Current time in ms, re-rendering every `every` ms.
export function useNow(every = 1000) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(t)
  }, [every])
  return now
}

// Ticks every second. dir 1 counts down to target, -1 counts up from it.
export function useClock(target, dir = 1) {
  const now = useNow()
  const s = Math.max(0, Math.floor((dir * (target - now)) / 1000))
  return [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Min', Math.floor(s / 60) % 60], ['Sec', s % 60]]
}
