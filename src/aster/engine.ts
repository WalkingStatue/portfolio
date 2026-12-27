import { fragment, vertex } from './shader'
import { lookOf, type Mood } from './moods'
import { lifted, petted, pokes, poseOf, thrown, woken } from './reactions'
import type { Gesture, Signal } from './signal'

/**
 * Aster is one fixed canvas that follows the page. Every `[data-mood]` section names a mood, and may
 * hold a `.aster` button marking where Aster sits. Whichever section fills most of the screen wins.
 * He can be poked, petted, picked up and thrown; reactions.ts holds what he does about it.
 * Without WebGL or JavaScript the still pictures inside the `.aster` buttons show instead.
 */
const CANVAS = 480
const BODY = 324 // width of the ball inside the canvas, in the same pixels
const SLEEP_AFTER = 14000
const HOLD = 160 // ms a finger rests on him before he lifts; quicker swipes scroll the page
const EYES = 12 // where eye openness sits in the list from lookOf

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
  const where = { t: at('t'), squish: at('squish'), roll: at('roll'), look: at('look'), pull: at('pull'), lids: at('lids'), body: at('body'), ink: at('ink'), face: at('face') }

  return (state: { seconds: number; squish: number; roll: number; lids: number[]; gaze: number[]; pull: number[]; look: number[] }) => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(where.t, state.seconds)
    gl.uniform1f(where.squish, state.squish)
    gl.uniform1f(where.roll, state.roll)
    gl.uniform2f(where.pull, state.pull[0], state.pull[1])
    gl.uniform2f(where.lids, state.lids[0], state.lids[1])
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
  const coarse = matchMedia('(pointer: coarse)').matches
  const layer = canvas.parentElement
  let paint = createPainter(canvas)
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
  let feeling: { mood: Mood; until: number } | undefined
  let gesture: { name: Gesture; start: number } | undefined
  let roll = 0
  let asleep = false
  let pokeCount = 0
  let lastPoke = -Infinity
  let petting = 0
  let held: { id: number; x: number; y: number; dx: number; dy: number; moved: boolean; touch: boolean } | undefined
  let holdTimer = 0
  let watching = !coarse // whether there is a cursor or finger to look at
  let scrolled = scrollY
  let finest = 960 // sharpest drawing size on touch screens, lowered if the phone struggles
  let slowness = 16
  let glance = { x: 0, y: 0, until: 0 }
  let nextIdle = performance.now() + 4000
  const bubble = document.querySelector<HTMLElement>('.aster-says')
  let bubbleUntil = 0

  function say(text: string, ms = 1900) {
    if (!bubble) return
    bubble.textContent = text
    bubble.classList.add('shown')
    bubbleUntil = performance.now() + ms
  }

  function react({ mood, says, gesture: name }: Signal, ms = 1500) {
    const now = performance.now()
    if (mood) feeling = { mood, until: now + ms }
    if (says) say(says, ms + 400)
    if (name) gesture = { name, start: now }
    // Without the running loop, redraw now and again once the reaction is over.
    if (still) {
      redraw()
      setTimeout(redraw, ms + 450)
    }
  }

  /** Small signs of life while nobody is doing anything. */
  function idle(now: number) {
    if (now < nextIdle || now - busy < 2500 || asleep || held) return
    nextIdle = now + 2600 + Math.random() * 3200
    const pick = Math.random()
    if (pick < 0.55) glance = { x: Math.random() - 0.5, y: Math.random() * 0.5 - 0.2, until: now + 1100 }
    else gesture = { name: pick < 0.8 ? 'wink' : 'hop', start: now }
  }
  let pointer = [innerWidth / 2, innerHeight / 2]
  let last = performance.now()
  let busy = last
  let painted = ''
  let request = 0

  function frame(now: number) {
    const gap = now - last
    const dt = clamp(gap / 1000, 0.001, 0.033)
    if (coarse && !still && gap < 100) {
      slowness += (gap - slowness) * 0.04
      if (slowness > 21 && finest > CANVAS) {
        finest = Math.max(CANVAS, finest - 240)
        slowness = 16
      }
    }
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
    if (!still && !asleep && now - busy > SLEEP_AFTER) {
      asleep = true
      say('Zzz', Infinity)
    }
    if (!still) idle(now)
    const mood = held?.moved ? 'shock' : feeling && now < feeling.until ? feeling.mood : asleep ? 'sleepy' : base
    const pose = !still && gesture ? poseOf(gesture.name, (now - gesture.start) / 1000) : undefined
    if (gesture && !pose) {
      if (gesture.name === 'hop' && !still) squishSpeed += 0.12
      gesture = undefined
    }

    const ease = still ? 1 : 1 - Math.exp(-dt * 6)
    const goal = lookOf(mood)
    // He opens his eyes to watch a cursor that comes close.
    const near = Math.hypot(pointer[0] - place.x - (CANVAS / 2) * place.s, pointer[1] - place.y - (CANVAS / 2) * place.s) < BODY * place.s * 1.1
    if (!still && watching && near && mood === base && now - busy < 4000) goal[EYES] = Math.max(goal[EYES], 0.95)
    look = look.map((n, i) => n + (goal[i] - n) * ease)

    const seat = best.querySelector('.aster')?.getBoundingClientRect()
    const small = innerWidth < 820
    const s = seat ? seat.width / BODY : small ? 0.2 : 0.27
    const cx = seat ? seat.left + seat.width / 2 : innerWidth / 2
    const cy = seat ? seat.top + seat.height / 2 : innerHeight * 0.82
    const onPage = coarse && !!seat && !held?.moved
    if (onPage) place.y += scrolled - scrollY
    scrolled = scrollY
    const target = held?.moved
      ? { x: held.x + held.dx, y: held.y + held.dy, s: place.s }
      : { x: cx - (CANVAS / 2) * s, y: cy - (CANVAS / 2) * s - (pose?.lift ?? 0) * 70 * s, s }
    const [stiff, damp] = held?.moved ? [420, 30] : [150, 17]
    for (const key of ['x', 'y', 's'] as const) {
      if (still || !placed) {
        place[key] = target[key]
        speed[key] = 0
      } else {
        speed[key] += ((target[key] - place[key]) * stiff - speed[key] * (key === 's' ? 22 : damp)) * dt
        place[key] += speed[key] * dt
      }
    }
    placed = true
    layer?.classList.toggle('on-page', onPage)
    const top = onPage ? scrollY : 0
    canvas.style.transform = `translate(${place.x}px,${place.y + top}px) scale(${place.s})`
    if (coarse) {
      const size = Math.min(finest, Math.ceil((CANVAS * s * devicePixelRatio) / 120) * 120)
      if (canvas.width !== size) canvas.width = canvas.height = size
    }

    squishSpeed += (-squish * 14 - squishSpeed * 9.6) * dt
    squish = still ? 0 : clamp(squish + squishSpeed * dt * 22, -0.5, 0.6)
    const breath = asleep ? Math.sin(now / 700) * 0.12 : 0

    const middle = [place.x + (CANVAS / 2) * place.s, place.y + (CANVAS / 2) * place.s]
    const rush = Math.hypot(speed.x, speed.y)
    const amount = still || rush < 60 ? 0 : Math.min(0.32, (rush - 60) / 5200)
    const pull = amount ? [(speed.x / rush) * amount, (-speed.y / rush) * amount] : [0, 0]
    const lean = still ? 0 : clamp(-speed.x / 4200, -0.45, 0.45)
    roll += (lean - roll) * ease

    const turn = still
      ? [0, 0]
      : now < glance.until
        ? [glance.x, glance.y]
      : asleep ? [0, -0.2] : !watching ? [0, 0] : [clamp(((pointer[0] - middle[0]) / innerWidth) * 1.1, -0.5, 0.5), clamp(((middle[1] - pointer[1]) / innerHeight) * 0.8, -0.34, 0.34)]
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

    if (bubble) {
      if (now > bubbleUntil) bubble.classList.remove('shown')
      else {
        const half = bubble.offsetWidth / 2
        const x = clamp(middle[0], half + 12, innerWidth - half - 12) - half
        const y = Math.max(10, middle[1] - (BODY / 2) * place.s - bubble.offsetHeight - 8)
        bubble.style.transform = `translate(${x}px,${y + top}px)`
      }
    }

    const lid = !still && now % 4300 < 130 ? 0.1 : 1
    paint?.({
      seconds: still ? 0 : now / 1000,
      squish: squish + breath,
      roll: roll + (pose?.roll ?? 0),
      lids: [lid, Math.min(lid, pose?.wink ?? 1)],
      gaze: [gaze[0] + (pose?.turnX ?? 0), gaze[1] + (pose?.turnY ?? 0)],
      pull,
      look,
    })
    if (!still) request = requestAnimationFrame(frame)
  }

  const redraw = () => {
    cancelAnimationFrame(request)
    request = requestAnimationFrame(frame)
  }
  const wake = () => {
    busy = performance.now()
    glance.until = 0
    if (asleep) {
      asleep = false
      squishSpeed += 0.12
      react(woken, 900)
    }
    if (still) redraw()
  }

  const seatOf = (target: EventTarget | null) => (target instanceof Element ? target.closest('.aster') : null)

  const lift = () => {
    if (!held || held.moved) return
    held.moved = true
    // Take the offset now, in case he was still settling when the finger landed.
    held.dx = place.x - held.x
    held.dy = place.y - held.y
    squishSpeed += 0.1
    root.classList.add('aster-held')
    react(lifted, 900)
  }

  addEventListener('pointerdown', (e) => {
    wake()
    pointer = [e.clientX, e.clientY]
    watching = true
    if (still || held || e.button !== 0 || !seatOf(e.target)) return
    const touch = e.pointerType === 'touch'
    if (touch) holdTimer = window.setTimeout(lift, HOLD)
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: place.x - e.clientX, dy: place.y - e.clientY, moved: false, touch }
  }, listen)

  addEventListener('pointermove', (e) => {
    const step = Math.hypot(e.clientX - pointer[0], e.clientY - pointer[1])
    pointer = [e.clientX, e.clientY]
    watching = true
    wake()
    if (held?.id === e.pointerId) {
      const dx = Math.abs(e.clientX - held.x)
      const dy = Math.abs(e.clientY - held.y)
      if (!held.moved && Math.hypot(dx, dy) > 8) {
        clearTimeout(holdTimer)
        if (held.touch && dy > dx) {
          held = undefined // a quick swipe up or down belongs to the page
          return
        }
        lift()
      }
      if (held.moved) {
        held.x = e.clientX
        held.y = e.clientY
      }
    } else if (e.pointerType === 'mouse' && seatOf(e.target)) {
      petting += step
      if (petting > 1100) {
        petting = -1600
        react(petted, 1800)
      }
    }
  }, listen)

  const drop = (e: PointerEvent) => {
    if (e.pointerType === 'touch') watching = false
    if (held?.id !== e.pointerId) return
    const moved = held.moved
    clearTimeout(holdTimer)
    held = undefined
    if (!moved) return
    root.classList.remove('aster-held')
    if (e.type === 'pointerup') react(thrown, 1300)
    // The click that ends a drag is not a poke.
    lastPoke = performance.now() + 60
  }
  addEventListener('pointerup', drop, listen)
  addEventListener('pointercancel', drop, listen)

  // Once he is lifted the page must stay put. Only his seats listen, so scrolling elsewhere stays fast.
  for (const seat of document.querySelectorAll<HTMLElement>('.aster')) {
    seat.addEventListener('touchmove', (e) => { if (held?.moved && e.cancelable) e.preventDefault() }, { signal: off.signal, passive: false })
    seat.addEventListener('contextmenu', (e) => { if (coarse) e.preventDefault() }, { signal: off.signal })
  }

  // Phones may take the drawing context away while the tab is in the background.
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); paint = null }, { signal: off.signal })
  canvas.addEventListener('webglcontextrestored', () => { paint = createPainter(canvas); redraw() }, listen)

  addEventListener('pointerover', (e) => {
    const target = e.target instanceof Element ? e.target : null
    if (!seatOf(target)) petting = Math.min(petting, 0)
    const remark = e.pointerType === 'mouse' ? target?.closest<HTMLElement>('[data-says]') : null
    if (remark && !remark.contains(e.relatedTarget as Node | null)) {
      react({ says: remark.dataset.says, gesture: 'hop' }, 1300)
    } else if (e.pointerType === 'mouse' && target?.closest('.badges li')) squishSpeed += 0.035
  }, listen)

  document.addEventListener('click', (e) => {
    const now = performance.now()
    if (!seatOf(e.target) || now < lastPoke) return
    pokeCount = now - lastPoke > 2600 ? 0 : pokeCount + 1
    lastPoke = now
    squishSpeed += 0.2
    react(pokes[pokeCount % pokes.length])
  }, listen)

  addEventListener('aster', (e) => react((e as CustomEvent<Signal>).detail), listen)
  addEventListener('scroll', wake, listen)
  addEventListener('resize', wake, listen)
  addEventListener('keydown', wake, listen)
  stillQuery.addEventListener('change', () => { still = stillQuery.matches && !forced; redraw() }, listen)

  const moods = new MutationObserver(() => { squishSpeed += 0.07; wake() })
  sections.forEach((section) => moods.observe(section, { attributeFilter: ['data-mood'] }))
  document.fonts.ready.then(() => { if (!off.signal.aborted) redraw() })
  redraw()

  return () => {
    off.abort()
    clearTimeout(holdTimer)
    moods.disconnect()
    cancelAnimationFrame(request)
    root.classList.remove('aster-on', 'aster-held')
    bubble?.classList.remove('shown')
  }
}
