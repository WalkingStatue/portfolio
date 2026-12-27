const ink = 'var(--ink)'
const faint = '#00000022'

function Bar({ x, y, w, fill = faint }: { x: number; y: number; w: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height="9" rx="4" fill={fill} />
}

function Screenshots() {
  return [-2, -1, 1, 2, 0].map((i) => {
    const found = i === 0
    return (
      <g key={i} transform={`translate(${200 + i * 72} ${found ? 146 : 166}) rotate(${i * 7})`}>
        <rect x="-48" y="-88" width="96" height="176" rx="14" fill={found ? ink : '#fff'} stroke={ink} strokeWidth="2" />
        <rect x="-34" y="-70" width="68" height="50" rx="8" fill={found ? 'var(--sky)' : faint} />
        <Bar x={-34} y={-6} w={found ? 68 : 52} fill={found ? '#fff' : faint} />
        <Bar x={-34} y={12} w={44} fill={found ? '#fff' : faint} />
      </g>
    )
  })
}

function Documents() {
  return (
    <>
      <rect x="20" y="10" width="200" height="280" rx="16" fill="#fff" />
      {Array.from({ length: 11 }, (_, i) => (
        <Bar key={i} x={42} y={36 + i * 22} w={i % 4 === 3 ? 90 : 156} fill={i === 5 || i === 6 ? ink : faint} />
      ))}
      <path d="M204 152C260 152 230 92 262 92" fill="none" stroke={ink} strokeWidth="3" />
      <rect x="252" y="50" width="140" height="84" rx="24" fill={ink} />
      <Bar x={272} y={74} w={98} fill="#fff" />
      <Bar x={272} y={94} w={70} fill="#fff" />
      <rect x="268" y="170" width="108" height="48" rx="24" fill="#fff" />
      <Bar x={288} y={190} w={66} />
    </>
  )
}

function Node() {
  return (
    <>
      <path d="M130 150H270" stroke={ink} strokeWidth="4" />
      <rect x="10" y="80" width="140" height="140" rx="26" fill={ink} />
      <path d="M62 126L38 150L62 174M98 126L122 150L98 174" fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="203" cy="150" r="17" fill={ink} />
      <rect x="256" y="60" width="134" height="180" rx="16" fill="#fff" />
      <rect x="276" y="86" width="94" height="14" rx="5" fill={ink} />
      {[94, 66, 94, 66, 94].map((w, i) => <Bar key={i} x={276} y={120 + i * 20} w={w} />)}
    </>
  )
}

const drawings = { screenshots: Screenshots, documents: Documents, node: Node }

export function Drawing({ name }: { name: keyof typeof drawings }) {
  const Picture = drawings[name]
  return <svg viewBox="0 0 400 300" aria-hidden="true"><Picture /></svg>
}
