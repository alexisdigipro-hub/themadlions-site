# roarstars.com

Pages are built by `node _src/build.mjs`; edit `_src/`, `assets/`, `img/`, never the .html files. Served by the Cloudflare Worker `roarstars`, which reads one commit (const BASE): push, then give it the new sha. Not part of themadlions.com.
