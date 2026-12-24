import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'

// Shared wrapper for the two places the room appears: downloads the 3D code only when close to the screen,
// draws only while on screen, and shows the still picture until then (or if 3D fails).
const RoomCanvas = lazy(() => import('./RoomCanvas'))

class Boundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function Poster({ model }) {
  return <img src={model.poster} alt={model.alt} decoding="async" className="h-full w-full object-contain" />
}

export default function Stage({ view, tier, model, quiet = false, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  const [load, setLoad] = useState(false)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setLoad(true)
      },
      { rootMargin: '200px' },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  const poster = <Poster model={model} />
  return (
    <div ref={ref} className={className}>
      {tier && load ? (
        <Boundary fallback={poster}>
          {/* quiet: the opening starts as a blueprint, so no finished picture flashes up first */}
          <Suspense fallback={quiet ? null : poster}>
            <RoomCanvas viewRef={view} visible={visible} tier={tier} label={model.alt} className="h-full w-full" />
          </Suspense>
        </Boundary>
      ) : tier && quiet ? null : (
        poster
      )}
    </div>
  )
}
