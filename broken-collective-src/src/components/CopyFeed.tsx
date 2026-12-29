'use client'

import { useState } from 'react'

export function CopyFeed({ url, label, done }: { url: string; label: string; done: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      type="button"
      className="tp-cta"
      onClick={() => navigator.clipboard?.writeText(url).then(() => { setOk(true); setTimeout(() => setOk(false), 2500) }, () => window.open(url, '_blank'))}
    >
      <span aria-live="polite">{ok ? done : label}</span>
    </button>
  )
}
