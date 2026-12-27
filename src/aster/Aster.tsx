/** Aster's seat on the page. The live canvas sits on top; the picture is the no-WebGL fallback. */
export function Aster() {
  return (
    <button type="button" className="aster" aria-label="Poke Aster">
      <img src="/aster.svg" alt="" width="128" height="128" />
    </button>
  )
}

/** Splits a line into words so CSS can light them up one after another. */
export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <span key={i}>
      <i style={{ '--n': i } as React.CSSProperties}>{word}</i>{' '}
    </span>
  ))
}

export function Guide({ says }: { says: string }) {
  return (
    <div className="guide">
      <Aster />
      <p className="line">
        <Words text={says} />
      </p>
    </div>
  )
}
