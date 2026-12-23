import { useEffect, useRef, useState } from 'react'
import { calm } from '../lib/fx'

// A departure-board number. The real figure is what renders (and what screen readers get); when the
// board scrolls into view each tile flips up from zero to its digit. Runs once. No motion if reduced.
export default function SplitFlap({ value }) {
  const ref = useRef(null)
  const [step, setStep] = useState(Infinity)

  useEffect(() => {
    const el = ref.current
    if (!el || calm() || !('IntersectionObserver' in window)) return undefined
    let timer
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        let n = 0
        setStep(0)
        timer = setInterval(() => {
          n += 1
          setStep(n)
          if (n >= 12) clearInterval(timer)
        }, 90)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearInterval(timer)
    }
  }, [])

  return (
    <span ref={ref} className="flap-board">
      <span className="sr-only">{value}</span>
      {[...String(value)].map((d, i) => {
        // Each tile runs a few flips longer than the one before, so they settle left to right.
        const left = 6 + i * 3 - step
        const shown = left > 0 ? (Number(d) - (left % 10) + 10) % 10 : Number(d)
        return (
          <span key={i} className="flap" aria-hidden="true">
            <span key={shown} className={step === Infinity || left < 0 ? undefined : 'flap-turn'}>{shown}</span>
          </span>
        )
      })}
    </span>
  )
}
