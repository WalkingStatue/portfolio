/**
 * MoodPixels moods. The first three numbers are the app's own hue, saturation and lightness.
 * The rest shape the face: eye openness, closed-eye arc, mouth curve, mouth openness,
 * brow tilt, brow visibility and blush.
 */
export const MOODS = {
  calm: [178, 34, 60, 0, -0.9, 0.9, 0, 0, 0, 0.25],
  happy: [50, 74, 62, 0, 1.5, 1.5, 0.35, 0, 0, 0.5],
  good: [105, 42, 62, 0.95, 0, 1.2, 0.1, 0, 0, 0.3],
  excited: [45, 82, 60, 1.15, 0, 1.4, 0.9, 0.15, 0.6, 0.4],
  confident: [205, 30, 58, 0.8, 0, 1, 0, -0.22, 1, 0.1],
  energetic: [130, 56, 52, 1.1, 0, 1.5, 0.7, -0.1, 0.7, 0.3],
  inLove: [344, 62, 66, 0, 1.6, 1.5, 0, 0, 0, 1],
  sleepy: [238, 30, 66, 0, -0.7, 0.15, 0.12, 0.1, 0.5, 0.15],
  anxious: [276, 48, 62, 1.1, 0, -1, 0, 0.42, 1, 0],
  sad: [212, 46, 58, 0.9, 0, -1.3, 0, 0.5, 1, 0],
  grumpy: [12, 52, 58, 0.75, 0, -0.9, 0, -0.5, 1, 0.1],
  dizzy: [292, 38, 66, 1.2, 0, 0.2, 0.75, 0.3, 0.8, 0.3],
  shock: [24, 62, 56, 1.35, 0, 0, 1, 0.1, 0.8, 0.4],
} as const

export type Mood = keyof typeof MOODS

type Rgb = [number, number, number]

export function hslToRgb(h: number, s: number, l: number): Rgb {
  const sat = s / 100
  const light = l / 100
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    return light - sat * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [channel(0), channel(8), channel(4)]
}

/** Flat list so it can be eased number by number: body, sky, ground, ink (rgb each), then 7 face values. */
export function lookOf(mood: Mood): number[] {
  const [h, s, l, ...face] = MOODS[mood]
  return [
    ...hslToRgb(h, Math.min(s + 16, 92), l),
    ...hslToRgb(h, Math.min(s + 14, 90), 77),
    ...hslToRgb(h, Math.min(s + 6, 80), 91),
    ...hslToRgb(h, 50, 12),
    ...face,
  ]
}

export const swatch = (mood: Mood) => {
  const [h, s, l] = MOODS[mood]
  return `hsl(${h} ${s}% ${l}%)`
}
