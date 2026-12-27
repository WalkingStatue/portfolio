import { useState } from 'react'
import { Aster } from '../aster/Aster'
import type { Mood } from '../aster/moods'
import { findAnswer } from './ask'

const suggestions = ['Has Dhruv led clients?', 'Can Dhruv automate manual work?', 'Does Dhruv know Python?', 'Can Dhruv juggle?']
const pleased: Mood[] = ['happy', 'excited', 'confident', 'energetic']

export function AskAster() {
  const [question, setQuestion] = useState('')
  const [reply, setReply] = useState<{ text: string; source: string; mood: Mood }>({
    text: 'Ask me about Dhruv. I only repeat what’s true.',
    source: '',
    mood: 'calm',
  })

  function ask(text: string) {
    if (!text.trim()) return
    const found = findAnswer(text)
    setReply(
      found
        ? { text: found.text, source: `From: ${found.source}`, mood: pleased[found.text.length % pleased.length] }
        : { text: 'No idea, and I won’t make it up. Ask Dhruv directly.', source: '', mood: 'sad' },
    )
  }

  return (
    <section id="ask" className="ask" data-mood={reply.mood} aria-label="Ask Aster about Dhruv">
      <Aster />
      <div aria-live="polite">
        <p className="reply">{reply.text}</p>
        <p className="source">{reply.source}</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(question) }}>
        <input id="question" aria-label="Your question" placeholder="Has Dhruv led clients?" autoComplete="off" value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button type="submit" className="button">Ask</button>
      </form>
      <div className="suggestions">
        {suggestions.map((s) => (
          <button key={s} type="button" onClick={() => { setQuestion(s); ask(s) }}>{s}</button>
        ))}
      </div>
    </section>
  )
}
