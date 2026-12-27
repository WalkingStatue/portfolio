import type { Mood } from './moods'

export type Gesture = 'nod' | 'shake' | 'hop' | 'dizzy' | 'wink' | 'think' | 'read'
export interface Signal {
  gesture?: Gesture
  says?: string
  mood?: Mood
}

/** Lets the page talk to Aster without knowing how he is drawn. */
export function tellAster(detail: Signal) {
  dispatchEvent(new CustomEvent<Signal>('aster', { detail }))
}
