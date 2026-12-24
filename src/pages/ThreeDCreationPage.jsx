import { useState } from 'react'
import { Link } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs'
import CtaButtons from '../components/CtaButtons'
import ServiceVoices from '../components/ServiceVoices'
import BuildStory from '../components/threeD/BuildStory'
import TryIt from '../components/threeD/TryIt'
import { threeDCreation as page } from '../data/threeDCreation'
import { sceneTier } from '../lib/scene3d'
import '../components/threeD/threeD.css'

const section = (id) => page.sections.find((s) => s.id === id)

const linkClass = 'mt-3 inline-block border-b border-paper pb-0.5 text-sm font-semibold transition-colors hover:border-amber hover:text-amber'

function Head({ s }) {
  return (
    <>
      <h2 className="text-4xl md:text-6xl">{s.title}</h2>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{s.intro}</p>
    </>
  )
}

export default function ThreeDCreationPage() {
  const [tier] = useState(sceneTier)
  const [build, receive, why, faq, start] = ['what-we-build', 'what-you-receive', 'why-it-matters', 'before-you-ask', 'start'].map(section)
  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.blocks.map((b) => ({ '@type': 'Question', name: b.h, acceptedAnswer: { '@type': 'Answer', text: b.p } })),
  }

  const intro = (
    <>
      <div className="hero-crumbs">
        <Breadcrumbs items={[{ name: 'Services', to: '/services' }, { name: page.h1 }]} />
      </div>
      <h1 className="three-title mt-5">{page.h1}</h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted md:text-xl">{page.intro}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
        <Link to={start.cta.to} className="rounded-full bg-amber px-8 py-4 font-semibold text-ink">
          {start.cta.label}
        </Link>
        <a href="#what-we-build" className={linkClass.replace('mt-3 ', '')}>See what we create</a>
      </div>
    </>
  )

  return (
    <div className="pb-32">
      <title>{page.title}</title>
      <meta name="description" content={page.description} />
      <script type="application/ld+json">{JSON.stringify(faqLd)}</script>

      <section id="how-we-deliver" aria-label={section('how-we-deliver').title}>
        <BuildStory model={page.model} steps={section('how-we-deliver').blocks} tier={tier} intro={intro} />
      </section>

      <div className="mx-auto max-w-[1240px] px-gutter">
        <section id={build.id} className="scroll-mt-32 pt-24">
          <Head s={build} />
          <ul className="mt-14 grid gap-x-16 md:grid-cols-2">
            {build.blocks.map((b) => (
              <li key={b.h} className="border-t border-paper/15 py-8">
                <h3 className="text-2xl md:text-3xl">{b.h}</h3>
                <p className="mt-3 text-lg leading-relaxed text-muted">{b.p}</p>
                {b.link && <Link to={b.link.to} className={linkClass}>{b.link.label}</Link>}
              </li>
            ))}
          </ul>
        </section>

        <TryIt model={page.model} tier={tier} />

        <section id={why.id} className="mt-32 scroll-mt-32">
          <Head s={why} />
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {why.blocks.map((b) => (
              <div key={b.h} className="border-t-2 border-amber pt-6">
                <h3 className="text-2xl">{b.h}</h3>
                <p className="mt-3 leading-relaxed text-muted">{b.p}</p>
                {b.link && <Link to={b.link.to} className={linkClass}>{b.link.label}</Link>}
              </div>
            ))}
          </div>
        </section>

        <section id={receive.id} className="mt-32 scroll-mt-32">
          <Head s={receive} />
          <ul className="mt-12 border-b border-paper/15">
            {receive.blocks.map((b) => (
              <li key={b.h} className="grid gap-2 border-t border-paper/15 py-7 md:grid-cols-2 md:gap-10">
                <h3 className="text-2xl">{b.h}</h3>
                <p className="text-lg leading-relaxed text-muted">{b.p}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id={faq.id} className="mt-32 max-w-4xl scroll-mt-32">
          <Head s={faq} />
          <div className="mt-10 divide-y divide-paper/10 border-y border-paper/10">
            {faq.blocks.map((b) => (
              <details key={b.h} name="faq-3d" className="faq py-6">
                <summary className="faq-q flex min-h-11 cursor-pointer list-none items-center justify-between gap-5 text-xl font-semibold marker:content-none">
                  {b.h}
                  <span aria-hidden="true" className="faq-icon" />
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-paper/70">{b.p}</p>
              </details>
            ))}
          </div>
        </section>

        <section id={start.id} className="mt-32 scroll-mt-32 rounded-3xl bg-amber p-8 text-ink md:p-16">
          <h2 className="text-4xl md:text-7xl">{start.title}</h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed md:text-xl">{start.intro}</p>
          <Link to={start.cta.to} className="mt-10 inline-block rounded-full bg-ink px-8 py-4 font-semibold text-paper">
            {start.cta.label}
          </Link>
        </section>

        <ServiceVoices />

        <section className="mt-32 border-t border-paper/15 pt-20">
          <h2 className="text-4xl md:text-6xl">Want this for your business?</h2>
          <p className="mt-6 max-w-xl text-xl leading-relaxed text-muted">
            Send me your website or Google listing link and I&apos;ll reply with three quick fixes. It&apos;s free,
            and there&apos;s no obligation to hire me.
          </p>
          <CtaButtons className="mt-10" />
        </section>
      </div>
    </div>
  )
}
