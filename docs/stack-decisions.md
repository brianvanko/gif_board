# Stack decisions (campaign FAC-48)

Target: move gif_board from its 2015 stack to a current one in ten small, revertible pull requests.

| # | Choice | Reason | Rejected alternative |
|---|--------|--------|----------------------|
| 1 | Node 24 LTS | Current long-term-support runtime; node-sass and gulp 3 cannot run on it, which forces the clean-up. | Staying on an old Node with old tooling (end of life, no security fixes). |
| 2 | Express 5 | Same API shape as Express 4, maintained, native promise support in handlers. | Fastify or Koa (a rewrite of every route for no gain in this campaign). |
| 3 | Current Mongoose | Maintained driver and ODM; keeps the existing data and schema untouched. | Raw MongoDB driver (loses the model layer). |
| 4 | React 19 | Maintained React; replaces React 0.13 and the alt flux store. | Staying on React 0.13 (unmaintained). |
| 5 | React Router 7 | Maintained successor of react-router 0.13; covers the three screens '/', '/add', '/items/:id'. | Hand-written routing. |
| 6 | Vite | One tool replaces gulp 3, browserify, Babel 5 and bower. | Webpack (more configuration); keeping gulp (cannot run on Node 24). |
| 7 | Dart Sass (`sass` package) | node-sass is deprecated and its native build fails on Node 24; Dart Sass is pure JavaScript. | node-sass (native build breaks). |
| 8 | Vitest (+ supertest) | Fast, works with ESM and TypeScript, simple route tests without a database. | Jest (heavier setup); node:test (less tooling for the later TypeScript steps). |
| 9 | TypeScript | Types catch errors during the rewrite; adopted gradually in later steps. | Plain JavaScript (no checking). |

Step 1 changes only tooling for install, tests and CSS (`sass`, `bootstrap-sass` from npm instead of bower). Later steps are separate pull requests.
