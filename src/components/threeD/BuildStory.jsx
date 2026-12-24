import { useEffect, useRef, useState } from 'react'
import Stage, { Poster } from './Stage'
import { CHAPTER_STARTS, chapterAt } from './timeline'

// The opening of the page: the room is built as you scroll, one chapter for each delivery step.
export default function BuildStory({ model, steps, tier, intro }) {
  const track = useRef(null)
  const bar = useRef(null)
  const view = useRef({ p: 0, yaw: 0 })
  const [chapter, setChapter] = useState(0)
  const [atStart, setAtStart] = useState(true)

  useEffect(() => {
    if (!tier) return undefined
    let frame = 0
    const read = () => {
      frame = 0
      const el = track.current
      const room = el.offsetHeight - window.innerHeight
      const p = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(1, room)))
      view.current.p = p
      bar.current.style.transform = `scaleX(${p})`
      setChapter(chapterAt(p))
      setAtStart(p < 0.06)
    }
    const onScroll = () => (frame ||= requestAnimationFrame(read))
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [tier])

  const goTo = (i) => {
    const el = track.current
    const room = el.offsetHeight - window.innerHeight
    // A little way into the chapter, so what it describes is on screen.
    const p = [0.12, 0.56, 1][i]
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + room * p, behavior: 'smooth' })
  }

  // Reduced motion or data saving: no pinned scroll and no 3D, the same steps as plain text.
  if (!tier) {
    return (
      <div data-hero className="mx-auto grid max-w-[1240px] gap-10 px-gutter pt-32 md:grid-cols-2 md:pt-40">
        <header className="md:col-span-2">{intro}</header>
        <div className="aspect-[4/3]">
          <Poster model={model} />
        </div>
        <ol className="space-y-8">
          {steps.map((s) => (
            <li key={s.h}>
              <h2 className="text-3xl">{s.h}</h2>
              <p className="mt-2 text-muted">{s.p}</p>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  return (
    <div ref={track} data-hero className="relative h-[360svh]">
      <div className="build-pin" data-start={atStart || undefined}>
        <div className="build-grid" aria-hidden="true" />
        <Stage view={view} tier={tier} model={model} className="build-stage" quiet />
        <header className="build-hero">{intro}</header>
        <div className="build-copy">
          <ol className="build-chapters">
            {steps.map((s, i) => (
              <li key={s.h} data-on={chapter === i || undefined}>
                <h2 className="build-title">{s.h}</h2>
                <p className="mt-3 max-w-md text-base leading-relaxed text-muted md:text-lg">{s.p}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 h-px bg-paper/15">
            <span ref={bar} className="block h-full origin-left scale-x-0 bg-amber" />
          </div>
          <div className="mt-1 flex">
            {CHAPTER_STARTS.map((start, i) => (
              <button
                key={start}
                type="button"
                onClick={() => goTo(i)}
                aria-current={chapter === i ? 'step' : undefined}
                className={`min-h-11 flex-1 text-left text-sm font-semibold transition-colors hover:text-amber ${chapter === i ? 'text-paper' : 'text-muted'}`}
              >
                {['Scope', 'Model', 'Deliver'][i]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
