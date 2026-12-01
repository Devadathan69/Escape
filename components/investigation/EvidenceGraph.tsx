'use client'

import { createContext, useContext, useMemo } from 'react'
import { Background, Controls, Handle, Position, ReactFlow, type Node, type NodeProps } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Pin } from 'lucide-react'
import { actions } from '@/stores/game'
import { appNames } from './Investigation'
import type { EvidenceGraphProps } from './board-types'

type ClueNode = Node<{ title: string; source: string }, 'clue'>
const positionMemory = new Map<string, { x: number; y: number }>()
const SelectedClue = createContext('')

function Clue({ data, id }: NodeProps<ClueNode>) {
  const selected = useContext(SelectedClue)
  return (
    <div className={`inv-node ${selected === id ? 'is-focus' : ''}`}>
      <Handle type="target" position={Position.Left} />
      <small>
        <Pin size={11} />
        {data.source}
      </small>
      <strong>{data.title}</strong>
      <Handle type="source" position={Position.Right} />
    </div>
  )
}
const nodeTypes = { clue: Clue }

export default function EvidenceGraph({ items, links, active, onSelect }: EvidenceGraphProps) {
  const signature = items.map((a) => a.id).join('|')
  const nodes = useMemo<ClueNode[]>(
    () =>
      items.map((item, index) => ({
        id: item.id,
        type: 'clue',
        position: positionMemory.get(item.id) ?? { x: (index % 3) * 235, y: Math.floor(index / 3) * 112 },
        data: { title: item.title, source: `${String(item.caseNumber).padStart(2, '0')} / ${appNames[item.app]}` },
        ariaLabel: item.title,
      })),
    [items],
  )
  const visible = new Set(items.map((a) => a.id))
  const edges = links
    .filter(([a, b]) => visible.has(a) && visible.has(b))
    .map(([a, b]) => ({
      id: [a, b].sort().join('::'),
      source: a,
      target: b,
      type: 'smoothstep',
      style: { stroke: '#d7a15b', strokeWidth: 2 },
    }))
  return (
    <SelectedClue.Provider value={active}>
      <div className="inv-graph" aria-label="Evidence relationship map">
        <ReactFlow<ClueNode>
          key={signature}
          defaultNodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeDragStop={(_, node) => positionMemory.set(node.id, node.position)}
          onConnect={(edge) => {
            if (edge.source && edge.target && edge.source !== edge.target) actions.link(edge.source, edge.target)
          }}
          onNodeClick={(_, node) => onSelect(node.id)}
          minZoom={0.16}
          maxZoom={2}
          fitView
          fitViewOptions={{ padding: 0.2, maxZoom: 1.05 }}
          colorMode="dark"
          nodesConnectable
          panOnScroll={false}
          zoomOnDoubleClick={false}
          preventScrolling
        >
          <Background gap={17} size={1} color="#31413f" />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </SelectedClue.Provider>
  )
}
