'use client'

import dynamic from 'next/dynamic'
import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, HardDrive, ShieldCheck } from 'lucide-react'
import { actions, useGame } from '@/stores/game'
import type { Difficulty } from '@/engine/types'
import { audioCue, audioPause, audioSettings, audioStart } from '@/lib/audio'
import { TitleScreen, type PanelName } from '@/components/shell/TitleScreen'
import { NexusMark } from '@/components/shell/identity'
import { initialWindows, viewportBounds } from '@/components/shell/windowing'

const Desktop = dynamic(() => import('@/components/shell/Desktop').then((m) => m.Desktop), {
  loading: () => (
    <div className="nx-page-loading" role="status">
      Opening workstation…
    </div>
  ),
})
const Panels = dynamic(() => import('@/components/shell/Panels').then((m) => m.Panels))
const CampaignOverlay = dynamic(() => import('@/components/investigation/Extras').then((m) => m.CampaignOverlay))
const Daily = dynamic(() => import('@/components/investigation/Extras').then((m) => m.Daily))
const ShareCard = dynamic(() => import('@/components/investigation/Extras').then((m) => m.ShareCard))

function BootScreen({ finish, reduced }: { finish: () => void; reduced: boolean }) {
  useEffect(() => {
    const id = window.setTimeout(finish, reduced ? 250 : 1500)
    return () => window.clearTimeout(id)
  }, [finish, reduced])
  return (
    <main className="nx-boot" aria-label="Workstation login">
      <div className="nx-boot-card">
        <NexusMark size={45} />
        <div className="nx-eyebrow">NEXUS OS / Guest access</div>
        <h1>Mounting workstation</h1>
        <div className="nx-boot-progress" aria-hidden="true">
          <span />
        </div>
        <p>
          <HardDrive size={15} /> Connecting to the case archive
        </p>
        <p>
          <ShieldCheck size={15} /> Signing in as guest investigator
        </p>
        <button className="nx-btn nx-btn-secondary" data-testid="skip-boot" onClick={finish}>
          Enter desktop <ArrowRight size={15} />
        </button>
      </div>
    </main>
  )
}

export default function Game() {
  const ready = useGame((s) => s.ready),
    save = useGame((s) => s.save),
    workspaceRevision = useGame((s) => s.workspaceRevision),
    storageIssue = useGame((s) => s.storageIssue)
  const [screen, setScreen] = useState<'title' | 'boot' | 'desktop'>('title')
  const [panel, setPanel] = useState<PanelName | null>(null)
  const [daily, setDaily] = useState<{ seed?: string } | null>(null)
  const [share, setShare] = useState(false)
  const [error, setError] = useState('')
  const working = useRef(false),
    lastVolume = useRef(45),
    activatedAudio = useRef(false)
  const home = useCallback(() => {
    setPanel(null)
    setScreen('title')
  }, [])
  const finishBoot = useCallback(() => setScreen('desktop'), [])

  useEffect(() => {
    let active = true
    Promise.resolve(actions.boot())
      .then(() => {
        if (!active) return
        const url = new URL(window.location.href)
        if (url.searchParams.has('daily'))
          setDaily({ seed: url.searchParams.get('daily')?.slice(0, 100) || undefined })
      })
      .catch(() => {
        if (active) setError('The saved investigation could not be opened. Check your browser storage settings.')
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    audioSettings(save.settings)
    const el = document.documentElement
    el.dataset.nxMotion = save.settings.reducedMotion ? 'reduced' : 'system'
    el.dataset.nxContrast = String(save.settings.highContrast)
    el.dataset.contrast = String(save.settings.highContrast)
    el.dataset.nxLarge = String(save.settings.largeText)
  }, [save.settings])

  useEffect(() => {
    const activate = () => {
      if (activatedAudio.current) return
      activatedAudio.current = true
      audioSettings(useGame.getState().save.settings)
      audioStart()
    }
    const visibility = () => {
      document.documentElement.dataset.nxHidden = String(document.hidden)
      if (document.hidden) audioPause()
      else if (activatedAudio.current) audioStart()
    }
    document.addEventListener('pointerdown', activate, { once: true })
    document.addEventListener('keydown', activate, { once: true })
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('pointerdown', activate)
      document.removeEventListener('keydown', activate)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  useEffect(() => {
    if (screen !== 'desktop') return
    let last = performance.now(),
      counting = !document.hidden
    let lastKeySound = 0
    const keySound = (event: KeyboardEvent) => {
      const now = performance.now()
      if (
        !event.repeat &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        now - lastKeySound >= 200 &&
        (event.key.length === 1 || event.key === 'Enter')
      ) {
        audioCue('click')
        lastKeySound = now
      }
    }
    const flush = () => {
      const now = performance.now()
      if (!counting) {
        last = now
        return
      }
      const seconds = Math.floor((now - last) / 1000)
      if (seconds > 0) {
        last += seconds * 1000
        actions.tick(seconds)
      }
    }
    const visibility = () => {
      flush()
      counting = !document.hidden
      last = performance.now()
    }
    const id = window.setInterval(flush, 5000)
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', flush)
    window.addEventListener('keydown', keySound)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', flush)
      window.removeEventListener('keydown', keySound)
      flush()
    }
  }, [screen])

  async function connect(job: () => unknown, first = false, mountWorkspace = first) {
    if (working.current) return
    working.current = true
    try {
      await job()
      if (mountWorkspace) actions.updateWindows(initialWindows(viewportBounds()))
      setPanel(null)
      setScreen(first ? 'boot' : 'desktop')
      if (first) audioCue('chapter')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The workstation could not open this case.')
    } finally {
      working.current = false
    }
  }
  const enter = (n: number, rewind: boolean) => {
    if (!save.started) {
      setPanel('new')
      return
    }
    void connect(() => (rewind ? actions.replayChapter(n) : actions.changeChapter(n)), rewind, true)
  }
  const sound = () => {
    const v = save.settings.master
    if (v) lastVolume.current = v
    actions.setSetting('master', v ? 0 : lastVolume.current || 45)
  }
  const closeDaily = () => {
    setDaily(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('daily')) {
      url.searchParams.delete('daily')
      window.history.replaceState(null, '', url)
    }
  }

  return (
    <div className="nx-root">
      {screen === 'title' && (
        <TitleScreen
          save={save}
          ready={ready}
          storageIssue={storageIssue}
          open={setPanel}
          onDaily={() => setDaily({})}
          onSound={sound}
          onPlay={() => {
            if (save.started) void connect(() => actions.resume())
            else setPanel('new')
          }}
        />
      )}
      {screen === 'boot' && (
        <BootScreen
          finish={finishBoot}
          reduced={
            save.settings.reducedMotion ||
            (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
          }
        />
      )}
      {screen === 'desktop' && (
        <Fragment key={workspaceRevision}>
          <Desktop home={home} panel={setPanel} daily={() => setDaily({})} blocked={!!(panel || daily || share)} />
          <CampaignOverlay
            onHome={home}
            onTimeline={() => {
              actions.dismissSummary()
              setPanel('timeline')
            }}
          />
        </Fragment>
      )}
      {panel && (
        <Panels
          key={panel}
          panel={panel}
          close={() => setPanel(null)}
          start={(mode: Difficulty) => {
            void connect(() => actions.start(mode), true)
          }}
          enter={enter}
          home={home}
          timeline={() => setPanel('timeline')}
          fork={(id) => void connect(() => actions.forkTimeline(id), false, true)}
          share={() => {
            setPanel(null)
            setShare(true)
          }}
        />
      )}
      {daily && <Daily onClose={closeDaily} seed={daily.seed} />}
      {share && <ShareCard onClose={() => setShare(false)} />}
      {(error || storageIssue) && (
        <div className="nx-system-warning" role="alert">
          <span>{error || storageIssue}</span>
          {error && <button onClick={() => setError('')}>Dismiss</button>}
        </div>
      )}
    </div>
  )
}
