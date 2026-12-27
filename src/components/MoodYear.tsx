import { useMemo, useRef, useState } from 'react'
import { swatch, type Mood } from '../aster/moods'

const choices: [Mood, string][] = [
  ['happy', 'Happy'],
  ['calm', 'Calm'],
  ['good', 'Good'],
  ['inLove', 'In love'],
  ['sleepy', 'Sleepy'],
  ['anxious', 'Anxious'],
]
const monthLengths = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Fixed seed, so the server and the browser draw the same sample year. */
function sampleYear(): (Mood | undefined)[] {
  let seed = 11
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  let mood: Mood = 'calm'
  return monthLengths.flatMap((days, month) =>
    Array.from({ length: days }, () => {
      if (random() < 0.42) mood = choices[Math.floor(random() * choices.length)][0]
      return month > 8 ? undefined : mood
    }),
  )
}

export function MoodYear({ mood, onMood }: { mood: Mood; onMood: (mood: Mood) => void }) {
  const [days, setDays] = useState(sampleYear)
  const painting = useRef(false)
  const cells = useMemo(
    () => monthLengths.flatMap((length, month) => Array.from({ length }, (_, day) => ({ month, day }))),
    [],
  )

  function paint(event: React.PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect()
    const day = Math.floor(((event.clientX - box.left) / box.width) * (402 / 13))
    const month = Math.floor(((event.clientY - box.top) / box.height) * (298 / 25))
    const index = cells.findIndex((cell) => cell.month === month && cell.day === day)
    if (index < 0) return
    setDays((now) => (now[index] === mood ? now : now.map((d, i) => (i === index ? mood : d))))
  }

  return (
    <div className="year">
      <div className="moods" role="group" aria-label="Pick a mood">
        {choices.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={key === mood} onClick={() => onMood(key)}>
            <span style={{ background: swatch(key) }} />
            {label}
          </button>
        ))}
      </div>
      <svg
        viewBox="0 0 402 298"
        role="img"
        aria-label="A sample year, one coloured square for each day"
        onPointerDown={(e) => {
          painting.current = true
          e.currentTarget.releasePointerCapture(e.pointerId)
          paint(e)
        }}
        onPointerMove={(e) => painting.current && e.buttons > 0 && paint(e)}
        onPointerUp={() => (painting.current = false)}
      >
        {cells.map(({ month, day }, i) => (
          <rect key={i} x={day * 13} y={month * 25} width="11" height="22" rx="4" fill={days[i] ? swatch(days[i]) : '#0000001a'} />
        ))}
      </svg>
      <p className="hint">Sample year. Pick a mood, then paint the days.</p>
    </div>
  )
}
