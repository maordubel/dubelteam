export const LANGS = ['he', 'en'] as const
export type Lang = (typeof LANGS)[number]

export function isLang(v: string): v is Lang {
  return (LANGS as readonly string[]).includes(v)
}

export const dirOf = (lang: Lang) => (lang === 'he' ? 'rtl' : 'ltr')

export type SeasonStatus = 'published' | 'editing'

export type Season = {
  year: number
  status: SeasonStatus
  /** Index into the illustration set (see components/Illustrations). */
  art: 'lockdown' | 'vaccine' | 'drift' | 'fracture' | 'war' | 'river'
}

/** The book is released season by season. Flip `status` to publish the next one. */
export const SEASONS: Season[] = [
  { year: 2020, status: 'published', art: 'lockdown' },
  { year: 2021, status: 'published', art: 'vaccine' },
  { year: 2022, status: 'published', art: 'drift' },
  { year: 2023, status: 'published', art: 'fracture' },
  { year: 2024, status: 'published', art: 'war' },
  { year: 2025, status: 'published', art: 'river' },
]

/** Chapter illustrations, keyed by `${season}-${number}`. */
export type ChapterArtKey =
  | 'terrace' | 'tea' | 'bar' | 'raid'
  | 'isolation' | 'nightmatch' | 'sky' | 'athens' | 'screens' | 'antenna'
  | 'tornphoto' | 'story'
  | 'lights' | 'static' | 'silence'
  | 'sparks' | 'relegation' | 'radio' | 'candles'
  | 'river' | 'pages' | 'notebook' | 'deal'

export const CHAPTER_ART: Record<string, ChapterArtKey> = {
  '2020-1': 'terrace',
  '2020-2': 'tea',
  '2020-3': 'bar',
  '2020-4': 'raid',
  '2021-1': 'isolation',
  '2021-2': 'nightmatch',
  '2021-3': 'sky',
  '2021-4': 'athens',
  '2021-5': 'screens',
  '2021-6': 'antenna',
  '2022-1': 'tornphoto',
  '2022-2': 'story',
  '2023-1': 'lights',
  '2023-2': 'static',
  '2023-3': 'silence',
  '2024-1': 'sparks',
  '2024-2': 'relegation',
  '2024-3': 'radio',
  '2024-4': 'candles',
  '2025-1': 'river',
  '2025-2': 'pages',
  '2025-3': 'notebook',
  '2025-4': 'deal',
}

export const ORIGIN = 'https://www.dubelteam.com'
export const BASE_PATH = '/broken-collective'
export const SITE_URL = `${ORIGIN}${BASE_PATH}`

/** Absolute URL for a path inside the book (paths start with '/'). */
export const abs = (path: string) => `${SITE_URL}${path}`

/**
 * Payments run on FAN LIFE's server and its Stripe account (the book site is static): plain links/forms to these doors.
 * PRINT mirrors fanlife/lib/book/catalog.ts (PAPERBACK + REGIONS) for the running total only — the server's numbers are
 * what Stripe charges. Change both together.
 */
export const PAY_URL = 'https://fanlife.dubelteam.com/api/book'
export const PRINT: {
  cents: number
  pairCents: number
  regions: Record<'il' | 'eu' | 'na' | 'world', { label: { he: string; en: string }; ship: Partial<Record<'standard' | 'express', { cents: number; pair: number; days: readonly [number, number] }>> }>
} = {
  cents: 1800,
  pairCents: 3200,
  regions: {
    il: { label: { he: 'ישראל', en: 'Israel' }, ship: { standard: { cents: 3200, pair: 600, days: [6, 12] } } },
    eu: { label: { he: 'אירופה ובריטניה', en: 'Europe & UK' }, ship: { standard: { cents: 700, pair: 300, days: [7, 14] }, express: { cents: 1400, pair: 400, days: [4, 8] } } },
    na: { label: { he: 'ארה״ב וקנדה', en: 'USA & Canada' }, ship: { standard: { cents: 600, pair: 300, days: [6, 12] }, express: { cents: 1900, pair: 500, days: [3, 6] } } },
    world: { label: { he: 'שאר העולם', en: 'Rest of the world' }, ship: { standard: { cents: 900, pair: 400, days: [12, 28] }, express: { cents: 1600, pair: 500, days: [5, 9] } } },
  },
}

/** the book's own goods (mirrors fanlife/lib/book/catalog.ts GOODS — the server's numbers are what Stripe charges).
 * Made in the EU: Stanley/Stella Creator 2.0 by OPT OnDemand, the distressed dad cap embroidered by Printful.
 * Photos are Printify's mockups of the two real products in the "Broken Collective" store. */
const MOCK = 'https://images.printify.com/mockup'
export const GOODS = {
  tee: {
    cents: 2900,
    colours: ['Natural Raw'],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'],
    ship: { il: 1000, eu: 500, na: 900, world: 1100 },
    photos: [`${MOCK}/6afc1aa78235d40d740c8687/106014/102331/broken-collective-tee.jpg`, `${MOCK}/6afc1aa78235d40d740c8687/106014/103511/broken-collective-tee.jpg`],
  },
  cap: {
    cents: 2900,
    colours: ['Black', 'Khaki'],
    sizes: ['One size'],
    ship: { il: 1000, eu: 500, na: 900, world: 1100 },
    photos: [`${MOCK}/6afc1c5655472a51c00eeb8e/118238/109493/broken-collective-cap.jpg`, `${MOCK}/6afc1c5655472a51c00eeb8e/118238/110016/broken-collective-cap.jpg`],
  },
} as const

/** The Kypseli Tapes — the book read as a series: on YouTube and as a podcast, one tape every Sunday at 19:00 (Athens).
 * Newest last. A tape may be listed ahead of time: the pages show it only once `at` has passed (useLive). */
export const CHANNEL = { url: 'https://www.youtube.com/@TheKypseliTapes', uploads: 'UUEfldw4qlzEAxBoNmgaWd7g' }
export type Tape = { n: number; id: string; chapter: string; title: { he: string; en: string }; hook: string; at: string; seconds: number }
export const TAPES: Tape[] = [
  { n: 0, id: 'Ya1CSJyEF1g', chapter: 'intro', title: { he: 'מבוא', en: 'Prologue' }, hook: 'Tel Aviv. Gaza. One red thread.', at: '2026-11-13T19:00:00+02:00', seconds: 335 },
  { n: 1, id: 'TsEOmP-VLgU', chapter: '2020-01', title: { he: 'הסדק במראה', en: 'The Crack in the Mirror' }, hook: 'January 2020: nobody knew what was coming.', at: '2026-11-15T19:00:00+02:00', seconds: 931 },
  { n: 2, id: 'HaPUCkgZKlo', chapter: '2020-02', title: { he: 'תה, לימון וספרים ישנים', en: 'Tea, Lemon and Old Books' }, hook: 'The night the world shut its doors.', at: '2026-11-22T19:00:00+02:00', seconds: 1339 },
  { n: 3, id: 'HfeqhcKdwUU', chapter: '2020-03', title: { he: 'מרידות קטנות', en: 'Small Rebellions' }, hook: 'The bar that didn’t officially exist.', at: '2026-11-29T19:00:00+02:00', seconds: 831 },
  { n: 4, id: 'eiF1Ba_xq1Y', chapter: '2020-03', title: { he: 'מרידות קטנות, חלק שני', en: 'Small Rebellions, Part Two' }, hook: 'The summer the city screamed.', at: '2026-12-06T19:00:00+02:00', seconds: 970 },
  { n: 5, id: 'wFvnX8GOM8U', chapter: '2020-04', title: { he: 'תחנה סופית', en: 'Last Stop' }, hook: 'The police raided the secret party.', at: '2026-12-13T19:00:00+02:00', seconds: 799 },
  { n: 6, id: 'om5DHvalziY', chapter: '2021-01', title: { he: 'נשימה כנשק', en: 'Breath as a Weapon' }, hook: 'Ten days locked in. Then he chose Athens.', at: '2026-12-20T19:00:00+02:00', seconds: 338 },
  { n: 7, id: 'aMjcSh0aSSg', chapter: '2021-02', title: { he: 'אמונה עיוורת', en: 'Blind Faith' }, hook: 'A boy in Gaza, a match in Tel Aviv, one wrong letter.', at: '2026-12-27T19:00:00+02:00', seconds: 466 },
  { n: 8, id: 'bNtvhqNOL6E', chapter: '2021-03', title: { he: 'נאמר כבר הכול', en: 'Everything Has Been Said' }, hook: 'Gaza and Holon, May 2021: the same eleven nights.', at: '2027-01-03T19:00:00+02:00', seconds: 720 },
  { n: 9, id: 'ck23UXSiytM', chapter: '2021-04', title: { he: 'רואים שלא רואים', en: 'Seeing Without Seeing' }, hook: 'The king has fallen. He was pouring drinks in Athens.', at: '2027-01-10T19:00:00+02:00', seconds: 438 },
  { n: 10, id: '1M4V58a2Tag', chapter: '2021-05', title: { he: 'יש לי סיכוי', en: 'I Have a Chance' }, hook: 'A boy from Gaza sent her a friend request.', at: '2027-01-17T19:00:00+02:00', seconds: 849 },
]
export const tapeNo = (x: { n: number }) => String(x.n).padStart(2, '0')
export const tapeFor = (chapterId: string) => TAPES.find((x) => x.chapter === chapterId) ?? null
/** The podcast: feed, audio and covers live in /podcast at the root of dubelteam.com (see podcast/README.md).
 * A platform's button appears once its address is filled in. */
export const PODCAST = {
  feed: `${ORIGIN}/podcast/en/feed.xml`,
  spotify: 'https://open.spotify.com/show/4gZU4y3kWarf98BnaC5zMt',
  apple: '',
  audio: (x: { n: number }) => `/podcast/en/audio/${tapeNo(x)}.mp3`,
  cover: (lang: Lang, x: { n: number }) => `/podcast/${lang}/web/${tapeNo(x)}.jpg`,
}
export const chapterHref = (lang: Lang, chapter: string) => {
  if (chapter === 'intro') return `/${lang}/prologue/`
  const [y, n] = chapter.split('-')
  return `/${lang}/${y}/${Number(n)}/`
}
/** the player: Hebrew pages open with the Hebrew subtitles on */
export const tapeEmbed = (id: string, lang: Lang) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&cc_load_policy=1&cc_lang_pref=${lang}&hl=${lang}`
