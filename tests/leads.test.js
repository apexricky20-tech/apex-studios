import test from 'node:test'
import assert from 'node:assert/strict'
import { findGaps, readHomepage } from '../functions/_lib/leads.js'

const filler = '<p>' + 'Rooms and meals by the lake. '.repeat(20) + '</p>'

test('a bare page reports each real gap', () => {
  assert.deepEqual(findGaps(filler).map((g) => g.id), ['contact', 'action', 'business', 'preview', 'map'])
})

test('a complete page reports nothing', () => {
  const full = `${filler}<a href="tel:+254700000000">Call</a><a href="/r"><span>Book now</span></a>
    <script type="application/ld+json">{"@type":"Hotel"}</script><meta property="og:image" content="x.jpg">
    <a href="https://maps.app.goo.gl/abc">Map</a>`
  assert.deepEqual(findGaps(full), [])
})

test('a page built by JavaScript is not judged', () => {
  assert.equal(findGaps('<div id="root"></div><script src="a.js"></script>'), null)
})

test('redirects to private addresses are refused', async () => {
  const fetcher = async () => new Response(null, { status: 302, headers: { Location: 'http://127.0.0.1/' } })
  assert.equal(await readHomepage('https://a.com/', fetcher), null)
})
