'use client'

import { useState } from 'react'
import { ArrowRight, GitFork, LockKeyhole, Trophy } from 'lucide-react'
import { ENDING_FAMILIES, ENDINGS } from '@/engine/endings'
import { CHECKPOINT_CHAPTER, CHECKPOINT_LABEL, CROSSINGS } from '@/engine/narrative'
import { CHECKPOINT_IDS, type CheckpointId, type Save } from '@/engine/types'
import { ClosingFileDetails, ClosingFileDownload } from '@/components/investigation/ClosingFile'
import { pad } from './identity'

export function OutcomeArchive({ save }: { save: Save }) {
  return (
    <div className="nx-outcomes" aria-label="Ending archive">
      {ENDING_FAMILIES.map((family, index) => {
        const group = ENDINGS.filter((ending) => ending.family.id === family.id)
        const found = group.filter((ending) => save.endings.includes(ending.id)).length
        return (
          <details key={family.id} className="nx-outcome-family">
            <summary>
              <span>{found ? family.title : `Sealed dossier ${pad(index + 1)}`}</span>
              <small>
                {found}/{group.length}
              </small>
            </summary>
            {found > 0 && <p>{family.description}</p>}
            <div className="nx-rewards">
              {group.map((ending) => {
                const known = save.endings.includes(ending.id)
                const number = String(ending.number).padStart(3, '0')
                return (
                  <article className={known ? 'nx-reward nx-earned' : 'nx-reward'} key={ending.id}>
                    {known ? <Trophy size={18} /> : <LockKeyhole size={16} />}
                    <div>
                      <h3>{known ? ending.title : `Sealed ending ${number}`}</h3>
                      {known && (
                        <details className="nx-outcome-exhibit" data-testid={`collected-outcome-${number}`}>
                          <summary>Read closing file {number}</summary>
                          <p>{ending.epilogue}</p>
                          <ClosingFileDetails id={ending.id} />
                          <ClosingFileDownload id={ending.id} className="nx-btn nx-btn-secondary" />
                        </details>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </details>
        )
      })}
    </div>
  )
}

export function Timeline({ save, fork }: { save: Save; fork: (id: CheckpointId) => void }) {
  const [selected, setSelected] = useState<CheckpointId | null>(null)
  const available = CHECKPOINT_IDS.filter((id) => save.checkpoints[id])
  if (selected)
    return (
      <div className="nx-prose">
        <h3>Return to {CHECKPOINT_LABEL[selected].toLowerCase()}?</h3>
        <p>
          The investigation resumes just before this decision. Later findings and checkpoints follow the new
          timeline. Your discovered endings and achievements stay in the collection.
        </p>
        <div className="nx-dialog-actions">
          <button type="button" className="nx-btn nx-btn-secondary" onClick={() => setSelected(null)}>
            Go back
          </button>
          <button
            type="button"
            className="nx-btn nx-btn-primary"
            data-testid="confirm-fork"
            onClick={() => fork(selected)}
          >
            Fork timeline <GitFork size={16} />
          </button>
        </div>
      </div>
    )
  return (
    <div className="nx-chapters-list">
      {available.length === 0 && <p>Checkpoints appear here as you file major decisions.</p>}
      {available.map((id) => {
        const scene = CROSSINGS.find((crossing) => crossing.id === id)
        const priorChoice = scene?.options.find((option) => option.id === save.story[scene.id])
        return (
          <article className="nx-chapter-row" key={id}>
            <span className="nx-chapter-index">{pad(CHECKPOINT_CHAPTER[id])}</span>
            <span className="nx-chapter-title">
              <strong>{CHECKPOINT_LABEL[id]}</strong>
              <small>
                {priorChoice?.label ??
                  (id === 'finale' ? save.decisions.c12p11 : undefined) ??
                  'Before the decision'}
              </small>
            </span>
            <button
              type="button"
              className="nx-btn nx-btn-secondary"
              data-testid={`fork-${id}`}
              onClick={() => setSelected(id)}
            >
              Fork here <ArrowRight size={15} />
            </button>
          </article>
        )
      })}
    </div>
  )
}
