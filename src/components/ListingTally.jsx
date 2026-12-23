import { Link } from 'react-router-dom'
import { listings, listingsAsOf, totalInteractions } from '../data/listings'
import SplitFlap from './SplitFlap'

const top = Math.max(...listings.map((l) => l.interactions))

export default function ListingTally() {
  return (
    <section aria-labelledby="tally-title" className="mx-auto max-w-[1220px] px-gutter pt-24 md:pt-36">
      <p className="text-sm uppercase tracking-widest text-amber">On Google</p>
      <h2 id="tally-title" className="mt-4 text-[clamp(2rem,5vw,4rem)]">
        <SplitFlap value={totalInteractions} />
        <span className="mt-4 block max-w-2xl">customer interactions across four listings</span>
      </h2>
      <ul className="mt-10">
        {listings.map((l) => (
          <li key={l.name} className="border-t border-paper/15">
            <Link to={`/work/${l.slug}`} className="group block py-5">
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-lg transition-colors group-hover:text-amber md:text-2xl">{l.name}</span>
                <span className="text-lg tabular-nums md:text-2xl">{l.interactions}</span>
              </span>
              <span className="tally-track" aria-hidden="true">
                <span className="tally-bar" style={{ width: `${(l.interactions / top) * 100}%` }} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="border-t border-paper/15 pt-5 text-sm text-muted">
        Google Business Profile figures as shown on {listingsAsOf}.
      </p>
    </section>
  )
}
