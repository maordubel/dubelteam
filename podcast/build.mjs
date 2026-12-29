// Writes podcast/<lang>/feed.xml from podcast/<lang>/show.json. Run: node podcast/build.mjs
// Every episode goes into the file, future ones too: the site server (fanlife deploy/static) serves an episode only
// once its date has passed, so a tape goes out on its minute with nobody clicking and no deploy.
// Audio lives on the branch podcast-audio (<lang>/NN.mp3) and is reached as /podcast/<lang>/audio/NN.mp3.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const ORIGIN = 'https://www.dubelteam.com/podcast'
const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
// The newline after each tag keeps words apart in list previews (Spotify), which drop the tags.
const html = (s) => '<p>' + x(s).replace(/(https:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n\n+/g, '</p>\n<p>').replace(/\n/g, '<br/>\n') + '</p>'
const rfc = (d) => new Date(d).toUTCString().replace('GMT', '+0000')

for (const lang of fs.readdirSync(here).filter((d) => fs.existsSync(path.join(here, d, 'show.json')))) {
  const { show: s, episodes } = JSON.parse(fs.readFileSync(path.join(here, lang, 'show.json'), 'utf8'))
  const base = `${ORIGIN}/${lang}`
  const items = episodes.map((e) => {
    const n = String(e.n).padStart(2, '0')
    if (!e.bytes || !e.seconds || Number.isNaN(Date.parse(e.date))) throw new Error(`${lang} ${n}: bytes, seconds and date are required`)
    if (!fs.existsSync(path.join(here, lang, 'covers', `${n}.jpg`))) throw new Error(`${lang} ${n}: no cover`)
    return `<item>
<title>${x(e.title)}</title>
<itunes:title>${x(e.name)}</itunes:title>
<guid isPermaLink="false">kypseli-${lang}-${n}</guid>
<pubDate>${rfc(e.date)}</pubDate>
<link>${x(s.listen)}#tape-${n}</link>
<description><![CDATA[${html(e.description)}]]></description>
<enclosure url="${base}/audio/${n}.mp3" length="${e.bytes}" type="audio/mpeg"/>
<itunes:duration>${e.seconds}</itunes:duration>
<itunes:season>${e.season}</itunes:season>
<itunes:episode>${e.episode}</itunes:episode>
<itunes:episodeType>${e.type ?? 'full'}</itunes:episodeType>
<itunes:explicit>true</itunes:explicit>
<itunes:image href="${base}/covers/${n}.jpg"/>
</item>`
  })
  fs.writeFileSync(path.join(here, lang, 'feed.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:podcast="https://podcastindex.org/namespace/1.0">
<channel>
<title>${x(s.title)}</title>
<link>${x(s.listen)}</link>
<atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/>
<language>${lang}</language>
<copyright>${x(s.author)}</copyright>
<description><![CDATA[${html(s.description)}]]></description>
<itunes:author>${x(s.author)}</itunes:author>
<itunes:owner><itunes:name>${x(s.author)}</itunes:name><itunes:email>${x(s.email)}</itunes:email></itunes:owner>
<itunes:image href="${base}/covers/show.jpg"/>
<image><url>${base}/covers/show.jpg</url><title>${x(s.title)}</title><link>${x(s.listen)}</link></image>
<itunes:category text="Fiction"><itunes:category text="Drama"/></itunes:category>
<itunes:type>serial</itunes:type>
<itunes:explicit>true</itunes:explicit>
${items.join('\n')}
</channel>
</rss>
`)
  console.log(lang, episodes.length, 'episodes')
}
