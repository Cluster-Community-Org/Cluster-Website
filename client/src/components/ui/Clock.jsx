// Days : Hours : Min : Sec. A two-row grid keeps colons on the number line whatever the label height or digit count.
// roll: animate each digit change (the spotlight's flip effect).
// lg:gap-x-2: from 1024 to 1279px the clock sits in half a card, and wider gaps clip the digits.
export default function Clock({ parts, label, roll = false }) {
  return (
    <div role="timer" aria-label={label} className="relative grid justify-start items-center gap-x-2 sm:gap-x-6 lg:gap-x-2 xl:gap-x-6 gap-y-1" style={{ gridTemplateRows: 'auto auto' }}>
      {parts.map(([name, v], i) => [
        i > 0 && <span key={name + ':'} aria-hidden="true" className={`heading-2 text-graphite ${roll ? 'tick' : ''}`} style={{ gridRow: 1, gridColumn: 2 * i }}>:</span>,
        <span key={name} className={`heading-2 tabular-nums overflow-hidden ${i === 3 ? 'text-lime' : ''}`} style={{ gridRow: 1, gridColumn: 2 * i + 1 }}>
          <span key={v} className={roll ? 'roll' : ''}>{String(v).padStart(2, '0')}</span>
        </span>,
        <span key={name + '-label'} className="caption-3 text-mute" style={{ gridRow: 2, gridColumn: 2 * i + 1 }}>{name}</span>,
      ])}
    </div>
  )
}
