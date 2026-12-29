# The Kypseli Tapes — the podcast

- `en/show.json` is the source; `node podcast/build.mjs` writes `en/feed.xml`. The Hebrew show gets `he/show.json` when its narration exists.
- New tape: audio to the branch `podcast-audio` as `<lang>/NN.mp3` (under 20 MB, or it is not served as audio/mpeg), cover 3000×3000 to `<lang>/covers/NN.jpg`, a 720 px copy to `<lang>/web/NN.jpg`, an entry in `show.json`, the same tape in `broken-collective-src/src/lib/book.ts` (`TAPES`), then build.
- Dates may be in the future. The site server holds an episode back until its hour.
- Never change a `guid` or rename a published file: players would download the episode twice.
