'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ORIGIN, PODCAST, chapterHref, tapeNo, type Lang, type Tape } from '@/lib/book'
import { useLive } from './useLive'

const COPY = {
  en: {
    wall: 'Pick a tape', list: 'Side A to side B', play: 'Play', pause: 'Pause', back: 'Back 15 seconds', fwd: 'Forward 30 seconds', seek: 'Position in the tape',
    speed: 'Speed', read: 'Read', tape: 'Tape', next: 'Next', min: 'min', close: 'Stop and close the player', fail: 'This tape did not load. Try again in a moment.',
  },
  he: {
    wall: 'בוחרים קלטת', list: 'מצד א׳ לצד ב׳', play: 'ניגון', pause: 'השהיה', back: '15 שניות אחורה', fwd: '30 שניות קדימה', seek: 'מיקום בקלטת',
    speed: 'מהירות', read: 'לקרוא', tape: 'קלטת', next: 'הבאה בתור', min: 'דק׳', close: 'עצירה וסגירת הנגן', fail: 'הקלטת לא נטענה. נסו שוב בעוד רגע.',
  },
} as const

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
const KEY = 'bc:listen'
const load = (): Record<string, number> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

/**
 * The covers are one drawing: the red thread leaves each cover at the height it enters the next. Phone: a strip to pull
 * through the fingers, like tape. Desktop: a wall. Both feed one player that stays at the foot of the screen.
 */
export function ListenDeck({ lang, tapes, builtAt }: { lang: Lang; tapes: Tape[]; builtAt: number }) {
  const c = COPY[lang]
  const { out, next } = useLive(tapes, builtAt)
  const audio = useRef<HTMLAudioElement>(null)
  const [now, setNow] = useState<Tape | null>(null)
  const [on, setOn] = useState(false)
  const [at, setAt] = useState(0)
  const [rate, setRate] = useState(1)
  const [failed, setFailed] = useState(false)

  const start = useCallback((x: Tape) => {
    const a = audio.current
    if (!a) return
    if (a.dataset.n !== String(x.n)) {
      a.dataset.n = String(x.n)
      a.src = PODCAST.audio(x)
      const seen = load()[x.n] ?? 0
      const from = seen > 5 && seen < x.seconds - 20 ? seen : 0
      a.currentTime = from
      setAt(from)
      setNow(x)
      if ('mediaSession' in navigator)
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${tapeNo(x)} · ${x.title.en}`, artist: 'The Kypseli Tapes', album: 'Broken Collective',
          artwork: [{ src: `${ORIGIN}${PODCAST.cover('en', x)}`, sizes: '720x720', type: 'image/jpeg' }],
        })
    }
    setFailed(false)
    a.play().catch((e: unknown) => { if ((e as Error)?.name === 'NotAllowedError') setFailed(true) })
  }, [])
  const toggle = (x: Tape) => (now?.n === x.n && on ? audio.current?.pause() : start(x))
  const jump = (s: number) => { const a = audio.current; if (a) a.currentTime = Math.max(0, Math.min((now?.seconds ?? 0) - 1, a.currentTime + s)) }
  const speed = () => { const r = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1; setRate(r); if (audio.current) audio.current.playbackRate = r }
  const close = () => { const a = audio.current; if (a) { a.pause(); a.removeAttribute('src'); delete a.dataset.n } setNow(null); setOn(false) }

  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    const set = (k: MediaSessionAction, f: () => void) => { try { navigator.mediaSession.setActionHandler(k, f) } catch { /* not offered here */ } }
    set('seekbackward', () => jump(-15))
    set('seekforward', () => jump(30))
  })

  // a link to one tape (#tape-07) opens on it
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (/^tape-\d\d$/.test(id)) document.getElementById(id)?.scrollIntoView({ block: 'center' })
  }, [])

  const day = next ? new Intl.DateTimeFormat(lang === 'he' ? 'he-IL' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Athens' }).format(new Date(next.at)) : ''

  return (
    <>
      <h2 className="sr-only">{c.wall}</h2>
      <div className="ld-wall" dir="ltr">
        {out.map((x) => {
          const live = now?.n === x.n
          return (
            <button key={x.n} type="button" className="ld-cover" aria-pressed={live && on} aria-label={`${live && on ? c.pause : c.play} · ${c.tape} ${tapeNo(x)} · ${x.title[lang]}`} onClick={() => toggle(x)}>
              <img src={PODCAST.cover(lang, x)} alt="" width={720} height={720} loading={x.n < 3 ? 'eager' : 'lazy'} />
              <span className="ld-badge" aria-hidden="true">{live && on ? <Pause /> : <Play />}</span>
            </button>
          )
        })}
      </div>

      <div className="mx-auto max-w-6xl px-5 desk:px-10">
        <h2 className="mt-12 font-display text-h2">{c.list}</h2>
        <ol className="ld-list">
          {out.map((x) => {
            const live = now?.n === x.n
            return (
              <li key={x.n} id={`tape-${tapeNo(x)}`} data-on={live || undefined}>
                <button type="button" className="ld-row" onClick={() => toggle(x)} aria-label={`${live && on ? c.pause : c.play} · ${x.title[lang]}`}>
                  <span className="ld-no" aria-hidden="true">{live ? (on ? <Pause /> : <Play />) : tapeNo(x)}</span>
                  <span className="min-w-0">
                    <span className="block font-display text-h4">{x.title[lang]}</span>
                    {lang === 'en' ? <span className="block text-sm text-ink-soft">{x.hook}</span> : null}
                  </span>
                </button>
                <span className="ld-min">{Math.round(x.seconds / 60)} {c.min}</span>
                <Link href={chapterHref(lang, x.chapter)} className="ld-read" aria-label={`${c.read} · ${x.title[lang]}`}>{c.read}</Link>
              </li>
            )
          })}
          {next ? (
            <li className="ld-next">
              <span className="tp-rec">{c.next}</span>
              <span className="font-display text-h4">{tapeNo(next)} · {next.title[lang]}</span>
              <span className="text-sm text-ink-soft">{day} · 19:00</span>
            </li>
          ) : null}
        </ol>
      </div>

      <audio
        ref={audio}
        preload="none"
        onPlay={(e) => { e.currentTarget.playbackRate = rate; setOn(true) }}
        onPlaying={() => setFailed(false)}
        onPause={() => setOn(false)}
        onError={(e) => {
          const a = e.currentTarget
          const src = a.getAttribute('src')
          if (!src || !now) return
          // the store sends large files without a sound type, which some browsers refuse: hand them the same file, named
          if (!src.startsWith('blob:')) {
            const n = String(now.n)
            const from = at
            fetch(src)
              .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
              .then((b) => {
                if (a.dataset.n !== n) return
                a.src = URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))
                a.currentTime = from
                return a.play()
              })
              .catch(() => { if (a.dataset.n === n) { setFailed(true); setOn(false) } })
            return
          }
          setFailed(true)
          setOn(false)
        }}
        onTimeUpdate={(e) => {
          const t = e.currentTarget.currentTime
          setAt(t)
          // a moving clock is the proof that it plays, whatever order the browser sent its events in
          if (!e.currentTarget.paused && t > 0) { setOn(true); setFailed(false) }
          if (now && Math.floor(t) % 5 === 0) try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [now.n]: Math.floor(t) })) } catch { /* private window */ }
        }}
        onEnded={() => {
          if (!now) return
          try { localStorage.setItem(KEY, JSON.stringify({ ...load(), [now.n]: 0 })) } catch { /* private window */ }
          const after = out.find((x) => x.n === now.n + 1)
          if (after) start(after)
        }}
      />
      {now ? (
        <section className="ld-bar" aria-label="The Kypseli Tapes">
          <input
            type="range" className="ld-seek" min={0} max={now.seconds} step={1} value={Math.min(at, now.seconds)} dir="ltr" aria-label={c.seek} aria-valuetext={clock(at)}
            style={{ ['--at' as string]: `${(Math.min(at, now.seconds) / now.seconds) * 100}%` }}
            onChange={(e) => { const v = Number(e.target.value); setAt(v); if (audio.current) audio.current.currentTime = v }}
          />
          <div className="ld-bar__in">
            <img src={PODCAST.cover(lang, now)} alt="" width={56} height={56} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-h4">{tapeNo(now)} · {now.title[lang]}</p>
              <p className="ld-time" role={failed && !on ? 'alert' : undefined}>{failed && !on ? c.fail : <span dir="ltr">{clock(at)} / {clock(now.seconds)}</span>}</p>
            </div>
            <div className="ld-keys" dir="ltr">
              <button type="button" onClick={speed} className="ld-key ld-key--text" aria-label={`${c.speed} ${rate}`}>{rate}×</button>
              <button type="button" onClick={() => jump(-15)} className="ld-key ld-key--text" aria-label={c.back}>−15</button>
              <button type="button" onClick={() => toggle(now)} className="ld-key ld-key--play" aria-label={on ? c.pause : c.play}>{on ? <Pause /> : <Play />}</button>
              <button type="button" onClick={() => jump(30)} className="ld-key ld-key--text" aria-label={c.fwd}>+30</button>
              <button type="button" onClick={close} className="ld-key ld-key--text ld-key--close" aria-label={c.close}>×</button>
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}

const Play = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 3.5 20 12 6 20.5Z" fill="currentColor" /></svg>
const Pause = () => <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor" /></svg>
