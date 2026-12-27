import { fragment, vertex } from './shader'
import { lookOf, type Mood } from './moods'

/**
 * Aster is one fixed canvas that follows the page. Every `[data-mood]` section names a mood, and may
 * hold a `.aster` button marking where Aster sits. Whichever section fills most of the screen wins.
 * Without WebGL or JavaScript the still pictures inside the `.aster` buttons show instead.
 */
const CANVAS = 480
const BODY = 365 // width of the ball inside the canvas, in the same pixels
const SLEEP_AFTER = 14000

const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n))
const css = (rgb: number[]) => `rgb(${rgb.map((n) => Math.round(n * 255)).join(' ')})`

function createPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false })
  const program = gl?.createProgram()
  if (!gl || !program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, 'a')
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)
  const at = (name: string) => gl.getUniformLocation(program, name)
  const where = { t: at('t'), squish: at('squish'), blink: at('blink'), look: at('look'), body: at('body'), ink: at('ink'), face: at('face') }

  return (state: { seconds: number; squish: number; blink: number; gaze: number[]; look: number[] }) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(where.t, state.seconds)
    gl.uniform1f(where.squish, state.squish)
    gl.uniform1f(where.blink, state.blink)
    gl.uniform2f(where.look, state.gaze[0], state.gaze[1])
    gl.uniform3fv(where.body, state.look.slice(0, 3))
    gl.uniform3fv(where.ink, state.look.slice(9, 12))
    gl.uniform1fv(where.face, state.look.slice(12))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}

export function startAster(canvas: HTMLCanvasElement) {
  const root = document.documentElement
  const stillQuery = matchMedia('(prefers-reduced-motion: reduce)')
  // Add ?motion to the address to preview movement on a computer with animations turned off.
  const forced = new URLSearchParams(location.search).has('motion')
  let still = stillQuery.matches && !forced
  if (matchMedia('(pointer: coarse)').matches) canvas.width = canvas.height = CANVAS
  const paint = createPainter(canvas)
  if (paint) root.classList.add('aster-on')

  const sections = [...document.querySelectorAll<HTMLElement>('[data-mood]')]
  const words = [...document.querySelectorAll<HTMLElement>('.statement i')]
  const statement = document.querySelector<HTMLElement>('.statement')
  const off = new AbortController()
  const listen = { signal: off.signal, passive: true }

  let active: HTMLElement | undefined
  let base: Mood = 'calm'
  let look = lookOf(base)
  const gaze = [0, 0]
  const place = { x: 0, y: 0, s: 0.5 }
  const speed = { x: 0, y: 0, s: 0 }
  let placed = false
  let squish = 0
  let squishSpeed = 0
  let shockUntil = 0
  let pointer = [innerWidth / 2, innerHeight / 2]
  let last = performance.now()
  let busy = last
  let painted = ''
  let request = 0

  function frame(now: number) {
    const dt = clamp((now - last) / 1000, 0.001, 0.033)
    last = now

    let best = sections[0]
    let most = -Infinity
    for (const section of sections) {
      const r = section.getBoundingClientRect()
      const visible = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)
      if (visible > most) {
        most = visible
        best = section
      }
    }
    if (best !== active) {
      active?.classList.remove('on')
      best.classList.add('on')
      if (active) squishSpeed += 0.05
      active = best
    }
    if (best.dataset.mood !== 'keep') base = best.dataset.mood as Mood
    const mood = now < shockUntil ? 'shock' : !still && now - busy > SLEEP_AFTER ? 'sleepy' : base

    const ease = still ? 1 : 1 - Math.exp(-dt * 6)
    const goal = lookOf(mood)
    look = look.map((n, i) => n + (goal[i] - n) * ease)

    const seat = best.querySelector('.aster')?.getBoundingClientRect()
    const small = innerWidth < 820
    const s = seat ? seat.width / BODY : small ? 0.2 : 0.27
    const cx = seat ? seat.left + seat.width / 2 : innerWidth / 2
    const cy = seat ? seat.top + seat.height / 2 : innerHeight * 0.82
    const target = { x: cx - (CANVAS / 2) * s, y: cy - (CANVAS / 2) * s, s }
    for (const key of ['x', 'y', 's'] as const) {
      if (still || !placed) {
        place[key] = target[key]
        speed[key] = 0
      } else {
        speed[key] += ((target[key] - place[key]) * 150 - speed[key] * 21) * dt
        place[key] += speed[key] * dt
      }
    }
    placed = true
    canvas.style.transform = `translate(${place.x}px,${place.y}px) scale(${place.s})`

    squishSpeed += (-squish * 14 - squishSpeed * 9.6) * dt
    squish = still ? 0 : clamp(squish + squishSpeed * dt * 22, -0.5, 0.6)

    const middle = [place.x + (CANVAS / 2) * place.s, place.y + (CANVAS / 2) * place.s]
    const turn = still
      ? [0, 0]
      : [clamp(((pointer[0] - middle[0]) / innerWidth) * 1.1, -0.5, 0.5), clamp(((middle[1] - pointer[1]) / innerHeight) * 0.8, -0.34, 0.34)]
    gaze[0] += (turn[0] - gaze[0]) * ease
    gaze[1] += (turn[1] - gaze[1]) * ease

    const colours = [css(look.slice(3, 6)), css(look.slice(6, 9)), css(look.slice(9, 12))]
    if (colours.join() !== painted) {
      painted = colours.join()
      root.style.setProperty('--sky', colours[0])
      root.style.setProperty('--ground', colours[1])
      root.style.setProperty('--ink', colours[2])
    }

    if (statement) {
      const r = statement.getBoundingClientRect()
      const read = still ? 1 : (innerHeight * 0.25 - r.top) / (r.height - innerHeight)
      words.forEach((word, i) => word.classList.toggle('lit', i <= read * 1.15 * words.length))
    }

    paint?.({ seconds: still ? 0 : now / 1000, squish, blink: !still && now % 4300 < 130 ? 0.1 : 1, gaze, look })
    if (!still) request = requestAnimationFrame(frame)
  }

  const redraw = () => {
    cancelAnimationFrame(request)
    request = requestAnimationFrame(frame)
  }
  const wake = () => {
    busy = performance.now()
    if (still) redraw()
  }

  addEventListener('pointermove', (e) => { pointer = [e.clientX, e.clientY]; busy = performance.now() }, listen)
  addEventListener('scroll', wake, listen)
  addEventListener('resize', wake, listen)
  addEventListener('keydown', wake, listen)
  document.addEventListener('click', (e) => {
    if (e.target instanceof Element && e.target.closest('.aster')) {
      squishSpeed += 0.16
      shockUntil = performance.now() + 900
      if (still) setTimeout(redraw, 950)
    }
    wake()
  }, listen)
  stillQuery.addEventListener('change', () => { still = stillQuery.matches && !forced; redraw() }, listen)

  const moods = new MutationObserver(() => { squishSpeed += 0.07; wake() })
  sections.forEach((section) => moods.observe(section, { attributeFilter: ['data-mood'] }))
  document.fonts.ready.then(() => { if (!off.signal.aborted) redraw() })
  redraw()

  return () => {
    off.abort()
    moods.disconnect()
    cancelAnimationFrame(request)
    root.classList.remove('aster-on')
  }
}
