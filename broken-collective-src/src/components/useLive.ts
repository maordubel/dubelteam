'use client'

import { useEffect, useState } from 'react'
import type { Tape } from '@/lib/book'

/** The tapes that are out. The build decides what the static page holds; the reader's clock adds what came out since. */
export function useLive(tapes: Tape[], builtAt: number) {
  const [now, setNow] = useState(builtAt)
  useEffect(() => {
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(t)
  }, [])
  return { out: tapes.filter((x) => Date.parse(x.at) <= now), next: tapes.find((x) => Date.parse(x.at) > now) ?? null }
}
