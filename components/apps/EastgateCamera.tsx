import { useId } from 'react'

const labelStyle = { fontFamily: 'ui-monospace,monospace', letterSpacing: 2 } as const

function Trolley({ x, y = 0, phase = 0 }: { x: number; y?: number; phase?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="66" cy="183" rx="58" ry="7" fill="#2c403a" opacity=".53" />
      <path d="M15 113L99 106L116 116L27 126Z" fill="#95a99a" />
      <path d="M27 125L116 115V158L27 171Z" fill="#55737a" />
      <path d="M15 112L27 126V171L15 162Z" fill="#3b5359" />
      <path d="M34 134L110 124M33 143L110 133" fill="none" stroke="#7e9390" strokeWidth="2" />
      {[35, 104].map((pos, i) => (
        <g key={pos} transform={`translate(${pos} ${174 - i * 11}) rotate(${phase * 37})`}>
          <circle r="9" fill="#2c3d37" stroke="#849389" strokeWidth="2" />
          <path d="M-7 0H7M0-7V7" stroke="#89988a" strokeWidth="1.7" />
        </g>
      ))}
      <path
        d={`M35 110Q${50 + phase * 3} ${104 - phase * 4} 69 107L81 108L76 ${125 + phase * 5}L64 121L51 ${115 + phase * 4}Z`}
        fill="#b8b5ab"
        stroke="#8e9787"
      />
    </g>
  )
}

function Umbrella({ x, y, stage }: { x: number; y: number; stage: number }) {
  const angle = [-8, 32, 4][stage % 3]
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-16 5L20 2L26 51L-10 57Z" fill="#455a50" stroke="#7e9280" strokeWidth="2" />
      <path d="M-15 7L18 5M-14 17L21 14" stroke="#a2a78c" />
      <g transform={`translate(${stage === 2 ? 12 : 0},${stage === 2 ? 8 : 0}) rotate(${angle} 0 2)`}>
        <path
          d="M1 12L-5-69Q-6-84-15-82Q-23-80-20-73"
          fill="none"
          stroke="#e9dab0"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M-5-64L-7-20L0 12L9-3Z" fill="#ddba60" stroke="#827441" strokeWidth="1.8" />
        <path d="M-4-58L0-8L4-3" fill="none" stroke="#9c8449" />
      </g>
      <path d={`M${-20 + stage * 3} ${-69 + stage * 7}q-5 7 0 8q4-2 0-8`} fill="#d9e5db" />
      {stage === 2 && <path d="M6 3L20-4L25 0" fill="none" stroke="#c6c9af" strokeWidth="3" />}
    </g>
  )
}

function Bindu({ x, y, stage }: { x: number; y: number; stage: number }) {
  const reach = stage === 1 ? 12 : 0
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="102" rx="22" ry="5" fill="#263c34" opacity=".65" />
      <path d="M-9 63L-13 99M6 62L11 96" stroke="#33483e" strokeWidth="9" strokeLinecap="round" />
      <circle cx="0" cy="8" r="10" fill="#7f8170" />
      <path d="M-10 7Q-15-8 2-6Q13-3 10 7L6 2Z" fill="#394a3e" />
      <path d="M-7 19Q0 15 9 21L16 62L-15 67Z" fill="#55665b" stroke="#394e45" strokeWidth="2" />
      <path
        d={`M8 26Q21 40 ${32 + reach} ${stage === 1 ? 25 : 44}`}
        fill="none"
        stroke="#4e6154"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx={32 + reach} cy={stage === 1 ? 25 : 44} r="3.5" fill="#b5ae90" />
    </g>
  )
}

function Room({ cam, stage, sequence }: { cam: number; stage: number; sequence: boolean }) {
  return (
    <>
      <path d="M0 0H480V157L0 196Z" fill="#6a7c70" />
      <g stroke="#52675a" strokeWidth="1" opacity=".6">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M0 ${i * 25}L480 ${i * 24 - 6}`} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M${i * 42} 0v24m-18 0v25m18 0v25m-18 0v25m18 0v25m-18 0v25`} />
        ))}
      </g>
      <path d="M0 194L480 151V260H0Z" fill="#546a61" />
      <g stroke="#91a18e" strokeWidth="1" opacity=".4">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${112 + i * 36} 164L${-90 + i * 99} 260`} />
        ))}
        <path d="M0 218L480 180M0 248L480 210" />
      </g>
      {cam === 1 ? (
        <>
          <path d="M82 37H318V173L82 192Z" fill="#42584e" />
          <path d="M96 49L303 46V160L96 177Z" fill="#718577" />
          <path d="M197 46V170" stroke="#445b4e" strokeWidth="5" />
          <path d="M100 100L185 96M215 96L293 92" stroke="#a3ae97" strokeWidth="3" />
          <path d="M0 185L480 151" stroke="#abac94" strokeWidth="9" />
          <path d="M338 164l33-4 15 7-33 6z" fill="#94a591" />
          <text x="109" y="73" fill="#435a4d" fontSize="9" style={labelStyle}>
            PUBLIC ENTRANCE
          </text>
        </>
      ) : cam === 3 ? (
        <>
          <path d="M78 34L336 29V166L78 185Z" fill="#354f44" />
          <g fill="#b8b9a1" stroke="#758674" strokeWidth="2">
            {Array.from({ length: 4 }, (_, i) => (
              <path key={i} d={`M94 ${49 + i * 30}l210-11 9 15-214 12z`} />
            ))}
          </g>
          <path d="M92 38v151m220-164v151" stroke="#3a5145" strokeWidth="5" />
          <g stroke="#c0ccbe" strokeWidth="1.5">
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${150 + i * 24} 67v9m18 43v9`} />
            ))}
          </g>
        </>
      ) : (
        <>
          {cam === 2 ? (
            <>
              <path d="M10 104l128-10 26 15-129 19z" fill="#b0b697" />
              <path d="M34 127l130-17v60L34 191Z" fill="#4e6455" />
              <path d="M9 104l26 25v59l-26-13Z" fill="#415547" />
              <path d="M63 50l86-3v26l-86 3z" fill="#41584c" />
              <text x="71" y="65" fontSize="8" fill="#cfceb4" style={labelStyle}>
                RECEPTION
              </text>
              <path d="M337 27l90-3v109l-90 8z" fill="#50675a" stroke="#829581" strokeWidth="5" />
              <path d="M382 26v110" stroke="#374f42" strokeWidth="3" />
            </>
          ) : (
            <>
              <path d="M306 21l128-6v130l-128 15z" fill="#3c5246" />
              <path d="M314 28l112-6v117l-111 12z" fill="#839583" />
              <path d="M320 33l101-5v105l-101 11z" fill="#637c6d" />
              <path d="M369 30v107" stroke="#40564a" strokeWidth="3" />
              <rect x="350" y="11" width="39" height="10" fill="#374c41" />
              <path d="M365 13h10l-5 6z" fill={sequence && stage === 2 ? '#ffe397' : '#657467'} />
              <path d="M96 82h84v25H96z" fill="#40594c" />
              <text x="102" y="99" fontSize="8" fill="#d1d3b9" style={labelStyle}>
                EAST LIFT
              </text>
            </>
          )}
          <path d={cam === 2 ? 'M301 153L396 260' : 'M185 173L111 260'} stroke="#bbad7f" strokeWidth="3.5" />
          <Trolley
            x={cam === 2 ? 293 : sequence ? [185, 91, 46][stage % 3] : 200}
            y={cam === 2 ? 5 : 8}
            phase={stage}
          />
          <Umbrella
            x={cam === 2 ? 249 : 68}
            y={cam === 2 ? 155 : 162}
            stage={sequence ? (stage === 0 ? 1 : 2) : stage}
          />
          <Bindu
            x={cam === 2 ? 202 : 23}
            y={cam === 2 ? 75 : 83}
            stage={sequence ? (stage === 0 ? 1 : 2) : stage}
          />
        </>
      )}
    </>
  )
}

export default function EastgateCamera({ id, frame, caption }: { id: string; frame: number; caption: string }) {
  const uid = useId().replace(/:/g, '')
  const index = id === 'c03a02',
    repeat = id === 'c03a09',
    sequence = id === 'c03a13'
  const cam = index ? frame + 1 : id === 'c03a04' || sequence ? 4 : 2
  const stage = repeat ? frame % 3 : id === 'c03a08' ? 1 : index ? 0 : frame
  const stamp = index
    ? ['PAVEMENT', 'LOBBY', 'BINDERY', 'EAST LIFT'][frame]
    : repeat
      ? 'PUBLIC EXPORT'
      : caption.split('·')[0]
  return (
    <svg viewBox="0 0 480 260" aria-label={caption} role="img">
      <title>{caption}</title>
      <defs>
        <pattern id={`${uid}-lines`} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 2.5H3" stroke="#20382d" strokeWidth=".6" opacity=".48" />
        </pattern>
        <radialGradient id={`${uid}-shade`}>
          <stop offset=".55" stopColor="#152a20" stopOpacity="0" />
          <stop offset="1" stopColor="#172b23" stopOpacity=".4" />
        </radialGradient>
      </defs>
      {repeat ? (
        <>
          <rect width="480" height="260" fill="#4c6259" />
          <path d="M0 182L459 88M0 221L480 113M24 260L480 152" stroke="#839284" opacity=".7" strokeWidth="2" />
          <path d="M219 67L312 260" stroke="#c4b381" strokeWidth="7" />
          <g transform={`translate(${[18, 33, 48][stage]} -132) scale(1.95)`}>
            <Trolley x={18} phase={stage} />
          </g>
          <path d={`M310 ${83 + stage * 25}q-8 13-4 18q7 6 10-2q1-6-6-16Z`} fill="#c7d7c7" />
          <path d="M385 56q5-11 13-7q-7 4-7 11Z" fill="#d7dcc5" />
        </>
      ) : (
        <Room cam={cam} stage={stage} sequence={sequence} />
      )}
      <rect width="480" height="260" fill={`url(#${uid}-lines)`} />
      <rect width="480" height="260" fill={`url(#${uid}-shade)`} />
      <g stroke="#dbe2c8" fill="none" strokeWidth="1.3">
        <path d="M12 28V11H31m418 0h19v18m0 203v17h-18m-419 0H12v-17" />
      </g>
      <g fill="#e1e4ce" fontSize="10" style={labelStyle}>
        <text x="21" y="28">
          {repeat ? 'LOWER JUNCTION / PUBLIC COPY' : `C${cam} / LOWER JUNCTION`}
        </text>
        <text x="20" y="237">
          {stamp}
        </text>
      </g>
    </svg>
  )
}
