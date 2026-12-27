export const COLUMNS = 8
export const ROWS = 6

/** A* on a small grid. Returns the cells from start to end, or null when there is no way through. */
export function findRoute(start: number, end: number, walls: ReadonlySet<number>): number[] | null {
  const guess = (i: number) =>
    Math.abs((i % COLUMNS) - (end % COLUMNS)) + Math.abs(Math.floor(i / COLUMNS) - Math.floor(end / COLUMNS))
  const cost = new Map([[start, 0]])
  const from = new Map<number, number>()
  const open = [start]

  while (open.length) {
    open.sort((a, b) => cost.get(a)! + guess(a) - cost.get(b)! - guess(b))
    const cell = open.shift()!
    if (cell === end) {
      const route = [cell]
      while (from.has(route[0])) route.unshift(from.get(route[0])!)
      return route
    }
    const x = cell % COLUMNS
    const next = [cell - COLUMNS, cell + COLUMNS, x > 0 ? cell - 1 : -1, x < COLUMNS - 1 ? cell + 1 : -1]
    for (const n of next) {
      if (n < 0 || n >= COLUMNS * ROWS || walls.has(n)) continue
      const total = cost.get(cell)! + 1
      if (total >= (cost.get(n) ?? Infinity)) continue
      cost.set(n, total)
      from.set(n, cell)
      if (!open.includes(n)) open.push(n)
    }
  }
  return null
}
