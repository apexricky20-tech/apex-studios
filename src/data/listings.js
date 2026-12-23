// Google Business Profile figures, as shown on each profile's own dashboard card.
// Update the numbers and the date together. The home page total is worked out from these.
export const listingsAsOf = '23 December 2026'
export const listings = [
  { name: 'MT Betheli Digital Guest House B&B', slug: 'mt-betheli-digital-guest-house', interactions: 259 },
  { name: 'Digital Guest House', slug: 'digital-guest-house', interactions: 206 },
  { name: 'Bullhead Hotel & Butchery 1', slug: 'bullhead', interactions: 186 },
  { name: 'Bullhead Hotel & Butchery 2', slug: 'bullhead', interactions: 139 },
]
export const totalInteractions = listings.reduce((n, l) => n + l.interactions, 0)
export const interactionsFor = (slug) =>
  listings.filter((l) => l.slug === slug).reduce((n, l) => n + l.interactions, 0)
