import { answers } from '../content'

/** Keyword retrieval over real facts. Returns undefined rather than guessing. */
export function findAnswer(question: string) {
  const words = question.toLowerCase().match(/[a-z0-9]+/g) ?? []
  let best: (typeof answers)[number] | undefined
  let most = 0
  for (const answer of answers) {
    const hits = answer.keys.split(' ').filter((key) => words.some((w) => (key.length < 4 ? w === key : w.startsWith(key)))).length
    if (hits > most) {
      most = hits
      best = answer
    }
  }
  return best
}
