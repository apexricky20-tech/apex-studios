import { useRef, useState } from 'react'
import Stage from './Stage'

const LOOK_NAMES = [
  ['finished', 'Finished'],
  ['clay', 'Clay'],
  ['wireframe', 'Wireframe'],
  ['apart', 'Pulled apart'],
]

function Choice({ on, children, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-11 rounded-full border px-5 text-sm font-semibold transition-colors active:scale-[0.97] ${
        on ? 'border-paper bg-paper text-ink' : 'border-paper/25 hover:border-amber hover:text-amber'
      }`}
    >
      {children}
    </button>
  )
}

// The same model in different finishes and light: the visitor feels what "reuse the same model" means.
export default function TryIt({ model, tier }) {
  const [look, setLook] = useState('finished')
  const [evening, setEvening] = useState(false)
  const view = useRef({ p: 0, yaw: 0, look: 'finished', evening: false })

  if (!tier) return null
  return (
    <section aria-labelledby="try-title" className="mt-32">
      <h2 id="try-title" className="text-4xl md:text-6xl">One model, many pictures</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
        This is a live model, not a video. Change the finish or the light, then turn it with your finger or mouse.
      </p>
      <Stage view={view} tier={tier} model={model} className="mt-10 aspect-square w-full border-y border-paper/15 md:aspect-[16/9]" />
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <div role="group" aria-label="Finish" className="flex flex-wrap gap-2">
          {LOOK_NAMES.map(([key, name]) => (
            <Choice key={key} on={look === key} onClick={() => { view.current.look = key; setLook(key) }}>
              {name}
            </Choice>
          ))}
        </div>
        <div role="group" aria-label="Light" className="flex gap-2">
          {[['Day', false], ['Evening', true]].map(([name, value]) => (
            <Choice key={name} on={evening === value} onClick={() => { view.current.evening = value; setEvening(value) }}>
              {name}
            </Choice>
          ))}
        </div>
      </div>
    </section>
  )
}
