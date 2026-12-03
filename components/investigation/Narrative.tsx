'use client'

import { useState } from 'react'
import { ArrowRight, Check, FileClock, Radio } from 'lucide-react'
import { accessible } from '@/engine/model'
import { crossingAt, pendingCrossing } from '@/engine/narrative'
import type { AppId, Chapter, Save } from '@/engine/types'
import { actions } from '@/stores/game'

export function CrossingCard({ chapter, save }: { chapter: number; save: Save }) {
  const [selected, setSelected] = useState('')
  const scene = crossingAt(chapter)
  if (!scene || !save.completed.includes(scene.after)) return null
  const chosen = scene.options.find((option) => option.id === save.story[scene.id])
  if (!chosen && pendingCrossing(save)?.id !== scene.id) return null
  return (
    <section className="inv-crossing" aria-label={scene.title} data-testid={`story-${scene.id}`}>
      <div className="inv-meta">
        {chosen ? <Check size={14} /> : <Radio size={14} />} {chosen ? 'Decision filed' : scene.incoming}
      </div>
      <h3>{scene.title}</h3>
      {chosen ? (
        <p className="inv-crossing-receipt" role="status">
          <b>{chosen.label}</b> {chosen.receipt}
        </p>
      ) : (
        <>
          <p>{scene.message}</p>
          <fieldset className="inv-crossing-options">
            <legend className="nx-sr">Choose your response</legend>
            {scene.options.map((option) => (
              <button
                type="button"
                key={option.id}
                className={selected === option.id ? 'is-selected' : ''}
                data-testid={`story-${scene.id}-${option.id}`}
                aria-pressed={selected === option.id}
                onClick={() => setSelected(option.id)}
              >
                <strong>{option.label}</strong>
                <small>{option.detail}</small>
              </button>
            ))}
          </fieldset>
          <button
            type="button"
            className="inv-primary"
            data-testid={`story-commit-${scene.id}`}
            disabled={!selected}
            onClick={() => actions.chooseCrossing(scene.id, selected)}
          >
            File decision <ArrowRight size={15} />
          </button>
        </>
      )}
    </section>
  )
}

export function BranchMessages({
  chapter,
  save,
  openApp,
}: {
  chapter: Chapter
  save: Save
  openApp: (app: AppId, id?: string) => void
}) {
  const records = chapter.artifacts.filter(
    (a) => (a.when || chapter.featured?.includes(a.id)) && accessible(a, save),
  )
  if (!records.length) return null
  return (
    <aside className="inv-transmissions" aria-label="Incoming records">
      {records.map((record) => (
        <button
          key={record.id}
          type="button"
          data-testid={`transmission-${record.id}`}
          onClick={() => openApp(record.app, record.id)}
        >
          <FileClock size={16} />
          <span>
            <small>{save.seen.includes(record.id) ? 'Filed message' : 'Incoming record'}</small>
            <strong>{record.title}</strong>
          </span>
          <ArrowRight size={15} />
        </button>
      ))}
    </aside>
  )
}
