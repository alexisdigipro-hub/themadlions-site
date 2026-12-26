# roarstars.com

`google*.html` (Search Console) and the 32-letter `.txt` (IndexNow) are proofs of ownership: keep them. Words for search and AI: `_src/seo.mjs`, `_src/guides.mjs`; raise `DAY` in build.mjs when they change.

Pages are built by `node _src/build.mjs`; edit `_src/`, `assets/`, `img/`, never the .html files. Served by the Cloudflare Worker `roarstars`, which reads one commit (const BASE): push, then give it the new sha. Not part of themadlions.com.
