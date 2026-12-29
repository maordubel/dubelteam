'use client'

import { BASE_PATH, tapeNo, type Lang, type Tape } from '@/lib/book'
import { useLive } from './useLive'

/** At the end of a chapter: the same chapter to watch and to hear, once its tape is out. */
export function ChapterTape({ lang, tape, builtAt }: { lang: Lang; tape: Tape; builtAt: number }) {
  const { out } = useLive([tape], builtAt)
  if (!out.length) return null
  const he = lang === 'he'
  const no = tapeNo(tape)
  return (
    <div className="ch-tapes">
      <a className="ch-tape" href={`${BASE_PATH}/${lang}/tapes/#tape-${no}`}>
        <span className="tp-rec">REC</span>
        <span className="flex-1 font-display text-h4">{he ? `לצפות בקלטת ${no}` : `Watch tape ${no}`}</span>
        <span aria-hidden="true">{he ? '←' : '→'}</span>
      </a>
      <a className="ch-tape" href={`${BASE_PATH}/${lang}/listen/#tape-${no}`}>
        <span className="ld-reel" aria-hidden="true" />
        <span className="flex-1 font-display text-h4">{he ? 'להאזין לפרק (באנגלית)' : 'Listen to this chapter'}</span>
        <span aria-hidden="true">{he ? '←' : '→'}</span>
      </a>
    </div>
  )
}
