import { useState } from 'react'
import { COLUMNS, ROWS, findRoute } from './route'

const START = 16
const END = 39
const SIZE = 50
const centre = (cell: number) => `${(cell % COLUMNS) * SIZE + 23} ${Math.floor(cell / COLUMNS) * SIZE + 23}`

export function RescueGrid({ onStuck }: { onStuck: (stuck: boolean) => void }) {
  const [walls, setWalls] = useState<ReadonlySet<number>>(() => new Set([10, 18, 26, 21, 29, 37, 7, 15]))
  const [focus, setFocus] = useState(0)
  const route = findRoute(START, END, walls)

  function toggle(cell: number) {
    if (cell === START || cell === END) return
    const next = new Set(walls)
    if (!next.delete(cell)) next.add(cell)
    setWalls(next)
    onStuck(!findRoute(START, END, next))
  }

  function move(event: React.KeyboardEvent, cell: number) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }[event.key]
    if (step === undefined) return
    event.preventDefault()
    const next = cell + step
    if (next < 0 || next >= COLUMNS * ROWS) return
    setFocus(next)
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus()
  }

  const name = (cell: number) => {
    const spot = `row ${Math.floor(cell / COLUMNS) + 1}, column ${(cell % COLUMNS) + 1}`
    return cell === START ? `Rescuer, ${spot}` : cell === END ? `Survivor, ${spot}` : `Wall, ${spot}`
  }

  return (
    <div className="rescue">
      <div className="grid">
        <div className="cells" role="group" aria-label="Rescue grid. Arrow keys move, Enter adds or lifts a wall.">
          {Array.from({ length: COLUMNS * ROWS }, (_, cell) => (
            <button
              key={cell}
              type="button"
              tabIndex={cell === focus ? 0 : -1}
              aria-label={name(cell)}
              aria-pressed={cell === START || cell === END ? undefined : walls.has(cell)}
              onClick={() => { setFocus(cell); toggle(cell) }}
              onKeyDown={(e) => move(e, cell)}
            />
          ))}
        </div>
        <svg viewBox={`0 0 ${COLUMNS * SIZE - 4} ${ROWS * SIZE - 4}`} aria-hidden="true">
          {route && (
            <path d={`M${route.map(centre).join('L')}`} fill="none" stroke="var(--ink)" strokeWidth="6" strokeDasharray="1 13" strokeLinecap="round" strokeLinejoin="round" />
          )}
          <g transform={`translate(${centre(START)})`}><circle r="15" fill="var(--ink)" /></g>
          <g transform={`translate(${centre(END)})`}><circle r="13" fill="#fff" stroke="var(--ink)" strokeWidth="7" /></g>
        </svg>
      </div>
      <p className="hint" aria-live="polite">
        {route ? `Tap a square to add or lift a wall. Shortest way: ${route.length - 1} steps.` : 'No way through. Lift a wall, please.'}
      </p>
    </div>
  )
}
