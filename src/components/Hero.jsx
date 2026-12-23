import { useEffect, useState } from 'react'
import { useSite } from '../lib/content'
import CtaButtons from './CtaButtons'

const fade = 'linear-gradient(to bottom, black 70%, transparent 100%)'

export default function Hero() {
  const site = useSite()
  // True only when the page opened with the first screen already painted from the HTML: skip the intro
  // animations once, so nothing blinks. Cleared after mount so a later visit to the home page animates as usual.
  const [painted] = useState(() => document.documentElement.dataset.shell === '1')
  const still = painted ? ' no-intro' : ''
  useEffect(() => {
    delete document.documentElement.dataset.shell
  }, [])
  return (
    <>
      {/* Layer 1: the portrait stays pinned while the page scrolls over it */}
      <div className="sticky top-0 z-0 h-svh overflow-hidden bg-ink">
        <div className="absolute inset-x-0 bottom-[54svh] top-20 flex justify-center md:bottom-[40svh]">
          <img
            src={site.portrait}
            alt={`Portrait of ${site.name}, founder of Apex Studios`}
            fetchPriority="high"
            data-parallax="14"
            className={`hero-portrait h-full w-auto max-w-full object-contain${still}`}
            style={{ maskImage: fade, WebkitMaskImage: fade }}
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/80 to-transparent" />
      </div>

      {/* Layer 2: the text sits over the portrait, then scrolls away */}
      <div data-hero className="relative z-10 -mt-[100svh] flex h-svh flex-col items-center justify-end px-gutter pb-8 text-center">
        <h1 className="mx-auto mb-4 max-w-4xl text-balance text-[clamp(1.75rem,min(5vw,7svh),4.25rem)]">Websites, payments, automation and AI for hotels, lodges and restaurants</h1>
        <p className={`hero-rise max-w-2xl text-sm text-paper/80 md:text-base${still}`} style={{ animationDelay: '250ms' }}>
          I&apos;m {site.name}. I build the digital systems hotels, lodges and restaurants run on: websites,
          M-Pesa payments, WhatsApp automation and AI assistants that turn visitors into direct bookings,
          orders and paying guests.
        </p>

        <CtaButtons className={`hero-rise mt-6 justify-center${still}`} style={{ animationDelay: '400ms' }} />

        <ul className={`hero-rise mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-paper/70 max-md:px-14${still}`} style={{ animationDelay: '550ms' }}>
          {site.available !== false && (
          <li className="flex items-center gap-2 text-paper">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#12b76a] opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#12b76a]" />
            </span>
            {site.availability}
          </li>
          )}
          <li>{site.role}</li>
          <li>{site.location}</li>
        </ul>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
          className={`hero-rise mt-6 flex items-center gap-2 text-xs font-medium text-paper transition-colors hover:text-amber${still}`} style={{ animationDelay: '700ms' }}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 motion-safe:animate-bounce"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
          Scroll to explore
        </button>
      </div>
    </>
  )
}
