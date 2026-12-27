import type { Gesture, Signal } from './signal'

/** Quick pokes in a row walk down this list. The last one makes him dizzy and starts over. */
export const pokes: Signal[] = [
  { mood: 'shock', says: 'Boop.' },
  { mood: 'happy', says: 'That tickles.' },
  { mood: 'confident', says: 'I’m giving a tour here.' },
  { mood: 'grumpy', says: 'Poke Dhruv instead.' },
  { mood: 'dizzy', says: 'Now everything is spinning.', gesture: 'dizzy' },
]
export const petted: Signal = { mood: 'inLove', says: 'Okay, that’s nice.' }
export const lifted: Signal = { mood: 'shock', says: 'Whoa, put me down.' }
export const thrown: Signal = { mood: 'excited', says: 'Again!' }
export const woken: Signal = { mood: 'shock', says: 'I wasn’t asleep.' }

/** Seconds each gesture lasts. */
const lengths: Record<Gesture, number> = { nod: 0.9, shake: 0.9, hop: 0.6, dizzy: 1.9, wink: 0.35, think: 0.7, read: 1.2 }

export interface Pose {
  turnX: number
  turnY: number
  roll: number
  lift: number
  wink: number
}

/** Where a gesture puts him `seconds` after it began, or undefined once it is over. */
export function poseOf(gesture: Gesture, seconds: number): Pose | undefined {
  const length = lengths[gesture]
  if (seconds >= length) return undefined
  const fade = 1 - seconds / length
  const pose: Pose = { turnX: 0, turnY: 0, roll: 0, lift: 0, wink: 1 }
  if (gesture === 'nod') pose.turnY = Math.sin(seconds * 15) * 0.34 * fade
  if (gesture === 'shake') pose.turnX = Math.sin(seconds * 17) * 0.5 * fade
  if (gesture === 'hop') pose.lift = Math.sin((seconds / length) * Math.PI)
  if (gesture === 'wink') pose.wink = 0.1
  if (gesture === 'think') {
    pose.turnY = 0.3
    pose.roll = 0.16
  }
  if (gesture === 'read') pose.turnY = -0.42
  if (gesture === 'dizzy') {
    pose.turnX = Math.cos(seconds * 11) * 0.42 * fade
    pose.turnY = Math.sin(seconds * 11) * 0.36 * fade
    pose.roll = Math.sin(seconds * 8) * 0.4 * fade
  }
  return pose
}
