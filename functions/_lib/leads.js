// Reads a homepage's HTML for things that help a visitor become a customer. Only reports what is really
// missing from that code, and says nothing when the page cannot be judged.
import { normalizeUrl } from './pagespeed.js'

const CHECKS = [
  ['contact', /href\s*=\s*["']?(tel:|https?:\/\/(wa\.me|api\.whatsapp\.com|wa\.link))/i, 'No tap-to-call or WhatsApp link found', 'A phone visitor should be able to reach you in one tap.'],
  ['action', /<(a|button)\b[^>]*>(?:(?!<\/\1>)[\s\S]){0,200}?\b(book|reserve|order|buy|enquire|inquire|appointment|quote)/i, 'No clear button to book, order or enquire found', 'Visitors are more likely to act when the next step is obvious.'],
  ['business', /"@type"\s*:\s*\[?\s*"(\w*Business|Organization|Hotel|Resort|LodgingBusiness|Restaurant|Store|Dentist)"/i, 'No business details in the form Google reads', 'Name, address and hours can be labelled for search engines.'],
  ['preview', /<meta[^>]+property\s*=\s*["']og:image/i, 'No preview picture set for shared links', 'Links shared on WhatsApp may show up without your picture.'],
  ['map', /(google\.[a-z.]+\/maps|maps\.google\.|maps\.app\.goo\.gl|goo\.gl\/maps|g\.page\/)/i, 'No map or Google listing link found', 'Help people find you and read about you.'],
]

export function findGaps(html) {
  const code = String(html || '').replace(/<!--[\s\S]*?-->/g, '')
  const text = code.replace(/<(script|style|noscript|svg)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  // A page built by JavaScript has almost nothing in its code, so "missing" would be a guess.
  if (text.trim().length < 300) return null
  return CHECKS.filter(([, found]) => !found.test(code)).map(([id, , title, detail]) => ({ id, title, detail }))
}

// Fetches the homepage, checking every redirect against the same address rules. null = could not read.
export async function readHomepage(href, fetcher = fetch) {
  try {
    let url = href
    const signal = AbortSignal.timeout(10000)
    for (let hop = 0; hop < 4; hop++) {
      const res = await fetcher(url, { redirect: 'manual', signal, headers: { Accept: 'text/html', 'User-Agent': 'ApexStudiosSiteCheck/1.0' } })
      if (res.status >= 300 && res.status < 400) {
        url = normalizeUrl(new URL(res.headers.get('Location'), url).href)
        if (!url) return null
        continue
      }
      if (!res.ok || !/text\/html/i.test(res.headers.get('Content-Type') || '')) return null
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let html = ''
      let size = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return html
        size += value.length
        // Too big to read in full: judging half a page would report things as missing that are there.
        if (size > 1_500_000) {
          await reader.cancel()
          return null
        }
        html += decoder.decode(value, { stream: true })
      }
    }
    return null
  } catch {
    return null
  }
}
