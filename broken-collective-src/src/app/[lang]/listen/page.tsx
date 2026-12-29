import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CopyFeed } from '@/components/CopyFeed'
import { ListenDeck } from '@/components/ListenDeck'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { CHANNEL, LANGS, ORIGIN, PODCAST, TAPES, abs, isLang, tapeNo, type Lang } from '@/lib/book'

const COPY = {
  he: {
    title: 'קלטות קיפסלי · האזנה',
    kicker: 'הספר, באוזניים',
    lead: 'אלכס שר ביציע. מהראן צופה באותה קבוצה בסתר, מעזה. הספר מוקרא קלטת אחר קלטת, עם מוזיקה מקורית. מתחילים ב־00 וממשיכים לפי הסדר.',
    note: 'ההקראה כרגע באנגלית. הגרסה העברית בהכנה.',
    ai: 'נכתב בידי אדם. מוקרא בקול AI.',
    start: 'להאזין בספוטיפיי',
    copy: 'להעתיק קישור לאפליקציית פודקאסטים',
    copied: 'הקישור הועתק',
    watch: 'לצפות ביוטיוב',
    buy: 'הספר המודפס',
    back: 'חזרה לספר',
  },
  en: {
    title: 'The Kypseli Tapes · Listen',
    kicker: 'The book, out loud',
    lead: 'Alex sings in the stands. Mehran watches the same team in secret, from Gaza. The novel is read tape by tape, over an original score. Start at 00 and go in order.',
    note: 'A new tape every Sunday · 19:00 Athens',
    ai: 'Written by a human. Read by an AI voice.',
    start: 'Listen on Spotify',
    copy: 'Copy link for any podcast app',
    copied: 'Link copied',
    watch: 'Watch on YouTube',
    buy: 'The paperback',
    back: 'Back to the book',
  },
} as const

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const c = COPY[lang]
  const image = { url: `${ORIGIN}/podcast/${lang}/og.jpg`, width: 1200, height: 630 }
  return {
    title: { absolute: c.title },
    description: c.lead,
    alternates: {
      canonical: abs(`/${lang}/listen/`),
      languages: { he: abs('/he/listen/'), en: abs('/en/listen/') },
      types: { 'application/rss+xml': [{ url: PODCAST.feed, title: 'The Kypseli Tapes' }] },
    },
    openGraph: { type: 'website', title: c.title, description: c.lead, url: abs(`/${lang}/listen/`), siteName: 'The Kypseli Tapes', images: [image] },
    twitter: { card: 'summary_large_image', title: c.title, description: c.lead, images: [image.url] },
  }
}

export default async function Listen({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLang(lang)) notFound()
  const other: Lang = lang === 'he' ? 'en' : 'he'
  const c = COPY[lang]
  const builtAt = Date.now()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'PodcastSeries',
    name: 'The Kypseli Tapes',
    url: abs(`/${lang}/listen/`),
    webFeed: PODCAST.feed,
    sameAs: [PODCAST.spotify, PODCAST.apple].filter(Boolean),
    image: `${ORIGIN}/podcast/en/covers/show.jpg`,
    inLanguage: 'en',
    description: COPY.en.lead,
    hasPart: TAPES.filter((x) => Date.parse(x.at) <= builtAt).map((x) => ({
      '@type': 'PodcastEpisode',
      episodeNumber: x.n,
      name: `Tape ${tapeNo(x)} · ${x.title.en}`,
      datePublished: x.at,
      duration: `PT${Math.floor(x.seconds / 60)}M${x.seconds % 60}S`,
      associatedMedia: { '@type': 'MediaObject', contentUrl: `${ORIGIN}${PODCAST.audio(x)}` },
    })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader lang={lang} altHref={`/${other}/listen/`} />
      <main id="main" className="overflow-x-clip pt-4 desk:pt-6">
        <section className="ld-hero">
          <div className="ld-hero__text">
            <p className="kicker">{c.kicker}</p>
            <h1 className="ld-title" lang="en" dir="ltr">
              The Kypseli Tapes
            </h1>
            <p className="mt-5 max-w-[42ch] text-lead text-ink-soft">{c.lead}</p>
            <p className="mt-3 font-display text-h4 text-thread">{c.note}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {PODCAST.spotify ? (
                <a className="tp-cta ld-cta" href={PODCAST.spotify} target="_blank" rel="noopener noreferrer">
                  {c.start} <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              {PODCAST.apple ? (
                <a className="tp-cta" href={PODCAST.apple} target="_blank" rel="noopener noreferrer">
                  Apple Podcasts <span aria-hidden="true">↗</span>
                </a>
              ) : null}
              <a className="tp-cta" href={CHANNEL.url} target="_blank" rel="noopener noreferrer">
                {c.watch} <span aria-hidden="true">↗</span>
              </a>
              <CopyFeed url={PODCAST.feed} label={c.copy} done={c.copied} />
            </div>
          </div>
          <div className="ld-hero__art">
            <img src={`/podcast/${lang}/web/show.jpg`} alt="" width={1200} height={1200} />
          </div>
        </section>

        <ListenDeck lang={lang} tapes={TAPES} builtAt={builtAt} />

        <div className="mx-auto mt-12 flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 desk:px-10">
          <p className="text-sm text-ink-soft">{c.ai}</p>
          <div className="flex flex-wrap gap-3">
            <Link href={`/${lang}/`} className="tp-cta">{c.back}</Link>
            <Link href={`/${lang}/#paperback`} className="tp-cta">
              {c.buy} <span className="text-thread" dir="ltr">€18</span>
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter lang={lang} />
    </>
  )
}
