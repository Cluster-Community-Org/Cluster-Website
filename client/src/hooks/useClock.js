import { useEffect, useState } from 'react'

// Ticks every second. dir 1 counts down to target, -1 counts up from it.
export function useClock(target, dir = 1) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((dir * (target - now)) / 1000))
  return [['Days', Math.floor(s / 86400)], ['Hours', Math.floor(s / 3600) % 24], ['Min', Math.floor(s / 60) % 60], ['Sec', s % 60]]
}
