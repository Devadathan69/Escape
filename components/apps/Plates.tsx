import Image from 'next/image'
import { useId } from 'react'
import type { DeskRecord } from './records'
import EastgateCamera from './EastgateCamera'

function hash(value: string) {
  let result = 0
  for (const char of value) result = (result * 31 + char.charCodeAt(0)) >>> 0
  return result
}

function PumpHouseCamera({ id, frame, caption }: { id: string; frame: number; caption: string }) {
  const bus = [240, 132, -70][frame] ?? 132
  return (
    <svg viewBox="0 0 480 260" role="img" aria-label={caption}>
      <defs>
        <pattern id={id} width="13" height="9" patternUnits="userSpaceOnUse">
          <path d="M2 0l-2 6M10 3l-2 5" stroke="#9fb0a2" strokeOpacity=".3" />
        </pattern>
      </defs>
      <rect width="480" height="260" fill="#2a3d38" />
      <path d="M0 98L60 83l54 13 103-45 52 24 69-35 142 59v95H0Z" fill="#354943" />
      <path d="M0 180q173-100 480-70v150H0Z" fill="#56635a" />
      <path d="M0 227q198-108 480-89" fill="none" stroke="#a6ac92" strokeWidth="2.5" strokeDasharray="18 16" />
      <path d="M389 134V53h56v81m-75-81l43-25 51 25Z" fill="#313e36" stroke="#9aa08a" strokeWidth="3" />
      <path d="M356 128V75m-6 0h12" fill="none" stroke="#b7b89c" strokeWidth="3" />
      <g transform={`translate(${bus} 112)`}>
        <path d="M14 68l-30 14H11l14-13Z" fill="#d8d6ad" opacity=".45" />
        <rect width="164" height="67" rx="12" fill="#b2ad88" stroke="#3c4d40" strokeWidth="3" />
        <path d="M7 42h149v15H7Z" fill="#68786b" />
        <path d="M12 14h20v25H12m28-25h20v25H40m28-25h20v25H68m28-25h20v25H96m28-25h28v49h-28" fill="#3f5148" />
        <circle cx="28" cy="67" r="12" fill="#273832" />
        <circle cx="137" cy="67" r="12" fill="#273832" />
        <circle cx="6" cy="54" r="5" fill="#e2dbb5" />
      </g>
      {frame > 0 && (
        <g transform={`translate(${frame === 1 ? 278 : 306} 113)`}>
          <path
            d="M-10 13Q-9-7 8 0l5 14-2 25H-13ZM-8 38l-3 20M6 38l6 20"
            fill="#252f2b"
            stroke="#293933"
            strokeWidth="4"
          />
          <path d="M-9 25l7 2-1 8-7-1Z" fill="#aead93" />
        </g>
      )}
      <rect width="480" height="260" fill={`url(#${id})`} />
      <text x="14" y="22" fill="#d3dbc6" fontFamily="monospace" fontSize="12">
        R17 / PUMP HOUSE
      </text>
      <text x="14" y="243" fill="#d3dbc6" fontFamily="monospace" fontSize="12">
        {caption.slice(0, 8)} IST
      </text>
    </svg>
  )
}

export function Plate({
  record,
  frame,
  caption,
  zoom = 1,
  rotation = 0,
}: {
  record: DeskRecord
  frame?: number
  caption?: string
  zoom?: number
  rotation?: number
}) {
  const uid = useId().replace(/:/g, '')
  const seed = hash(record.id)
  const scene = frame !== undefined
  const title = caption || record.detail || record.body
  const hasImage = record.media?.startsWith('/assets/') && /\.(svg|png|webp|jpe?g)$/i.test(record.media)
  const hint = (caption ?? '').toLowerCase()
  const cartX = 32 + Math.min(frame ?? 0, 4) * 42
  const openDoor = /open|gap|ajar|cross|passes|walk/.test(hint) && !/closed/.test(hint)
  const stamp = frame === undefined ? record.title : `FRAME ${String(frame + 1).padStart(2, '0')}`
  return (
    <div className="nxv-plate">
      <div style={{ transform: `scale(${zoom}) rotate(${rotation}deg)` }} className="nxv-plate-transform">
        {scene && record.id === 'c03a19' ? (
          <PumpHouseCamera id={`${uid}-rain`} frame={frame} caption={title} />
        ) : scene && record.id.startsWith('c03') ? (
          <EastgateCamera id={record.id} frame={frame!} caption={title} />
        ) : hasImage ? (
          <Image src={record.media!} width={740} height={430} unoptimized alt={title} />
        ) : (
          <svg viewBox="0 0 344 190" role="img" aria-label={title}>
            <defs>
              <pattern id={`${uid}-scan`} width="4" height="4" patternUnits="userSpaceOnUse">
                <path d="M0 3.5H4" stroke="#d6ebd9" strokeOpacity=".13" strokeWidth=".55" />
              </pattern>
              <pattern id={`${uid}-grid`} width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M14 0H0V14" fill="none" stroke="#68817c" strokeOpacity=".38" strokeWidth=".6" />
              </pattern>
            </defs>
            <rect width="344" height="190" fill="#192c2c" />
            <rect width="344" height="190" fill={`url(#${uid}-grid)`} />
            {scene ? (
              <g stroke="#9aafa0" strokeLinejoin="round">
                <path d="M0 38L122 53H344V153L122 115L0 157Z" fill="#394b46" />
                <path d="M0 157L122 115L344 153V190H0Z" fill="#283b37" />
                {Array.from({ length: 11 }, (_, i) => (
                  <path key={i} d={`M122 115L${i * 37 - 26} 190`} opacity=".35" />
                ))}
                <path d="M118 113V52M129 116V55" />
                <rect x="192" y="63" width="38" height="66" fill="#24302d" />
                <path
                  d={openDoor ? 'M194 65L207 59V119L194 127Z' : 'M196 66H226V125L196 122Z'}
                  fill={openDoor ? '#6e7765' : '#53655b'}
                />
                <circle cx="220" cy="97" r="1.5" fill="#c2cdb6" />
                <path d="M249 75L306 78V101L249 96Z" fill="#65796d" />
                <g transform={`translate(${cartX},0)`}>
                  <path d="M37 114V95H45M38 112H69V124H39Z" fill="#819285" />
                  <circle cx="44" cy="127" r="3" fill="#263932" />
                  <circle cx="65" cy="127" r="3" fill="#263932" />
                </g>
                {/porter|person|visitor|figure|adrian|noah|operator|guard/.test(hint) && (
                  <g transform={`translate(${116 + (frame ?? 0) * 8},80)`} fill="#263832">
                    <circle cx="0" cy="0" r="5" />
                    <path d="M-5 8Q2 1 6 8L9 27H-7ZM-5 27L-9 49M4 27L9 47" strokeWidth="3" />
                  </g>
                )}
              </g>
            ) : (
              <g fill="none" stroke="#a6bcb1">
                <circle cx="172" cy="89" r="57" strokeWidth=".7" />
                <circle cx="172" cy="89" r="47" strokeDasharray="2 4" />
                <circle cx="172" cy="89" r="27" />
                <circle cx="172" cy="89" r="11" strokeWidth=".6" />
                <path d="M82 89H262M172 14V163M111 28V41H98M233 28V41H246M111 151V138H98M233 151V138H246" />
                <path d="M215 125Q221 137 235 137" opacity=".75" />
                {Array.from({ length: 25 }, (_, i) => (
                  <path key={i} opacity=".55" d={`M${62 + i * 9} 155v${(i + seed) % 4 === 0 ? 8 : 4}`} />
                ))}
              </g>
            )}
            <rect width="344" height="190" fill={`url(#${uid}-scan)`} />
            <g fill="none" stroke="#c5d0b7" strokeWidth="1">
              <path d="M9 24V9H25M319 9H335V24M9 166V181H25M335 166V181H319" />
            </g>
            <g fontFamily="monospace" fontSize="7" fill="#c1d1bd">
              <text x="16" y="23">
                {scene ? 'NEXUS / FRAME READER' : 'OPTICAL / CONTACT PLATE'}
              </text>
              <text x="16" y="173">
                {stamp.slice(0, 52).toUpperCase()}
              </text>
              <text x="278" y="173">
                {String(seed % 10000).padStart(4, '0')}
              </text>
            </g>
          </svg>
        )}
      </div>
    </div>
  )
}
