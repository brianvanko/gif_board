# Stack decisions

The owner approved these eight choices for the move off the 2015 stack (campaign FAC-48).

1. language: TypeScript (strict, erasable syntax only), converted after the rewrite.
   - Why: Catches the shape bugs this code already has (undefined action names, wrong refs). Node LTS runs .ts directly by stripping types, and Vite and Vitest need no extra setup. With about 20 files, conversion is cheap.
   - Rejected: Plain modern JavaScript with JSDoc and // @ts-check: fewer moving parts, but weaker checking and still needs tsc to enforce anything

2. server runtime and framework: Node.js Active LTS (.nvmrc 'lts/*', engines >=22.12 so the maintenance LTS also runs) with Express 5.
   - Why: Express 5 keeps the route table and handlers almost line for line, is the npm 'latest' Express, and handles rejected async handlers. Node --watch replaces nodemon.
   - Rejected: Fastify or Hono: faster and typed, but every route and middleware would be rewritten for an app with six endpoints

3. MongoDB access layer: Mongoose, current major.
   - Why: The schema file carries over unchanged, so the data model and the 'items' collection stay identical. The upgrade is mainly callbacks to async/await. Mongoose 4's 2.x driver cannot talk to current MongoDB servers.
   - Rejected: Official mongodb driver: one dependency fewer, but the schema and model defaults would move into hand-written code and risk changing stored document shape

4. frontend framework and router: React 19 with React Router 7 in declarative mode (BrowserRouter/Routes/Link/useParams), client-rendered and served from an Express SPA fallback.
   - Why: The components are already React classes and JSX, so the markup carries over. The three routes map one to one. SSR is dropped because today it renders an empty shell (data loads in componentDidMount), so users see the same screens.
   - Rejected: React Router 7 framework mode (SSR, loaders): more structure and a server build to maintain for no visible gain here. Preact/Vue: smaller, but less of the existing code carries over

5. state handling: React built-in state (useState/useEffect) plus one small typed fetch module for the API.
   - Why: Three screens, three requests, no shared state. Alt is unmaintained since 2017, and its stores/actions become a few lines of hooks each.
   - Rejected: TanStack Query (or Redux Toolkit/Zustand): good tools, but an extra dependency and concepts for three requests

6. build tool and dev server: Vite, current major, with a dev proxy from /api to Express.
   - Why: Replaces gulp, browserify, watchify, babelify, Babel 5 and bower with one maintained tool and one config file. Handles JSX/TS/CSS natively and shares config with Vitest.
   - Rejected: esbuild scripts or webpack/rspack: esbuild alone has no dev server with HMR and proxy, and webpack is more config to maintain

7. styling: Tailwind CSS v4 with theme tokens taken from app/stylesheets/theme.scss, plus shadcn primitives (button, input, label, textarea, card).
   - Why: Bootstrap 3 Sass is end of life and needs Sass and jQuery for the navbar. Tailwind and shadcn are what the factory's UI rules expect, and theme.scss's colours and font map one to one onto @theme tokens.
   - Rejected: Dart Sass with Bootstrap 5: keeps class-based styling, but Bootstrap 3 to 5 renames most classes used here anyway (panel, thumbnail, navbar-default), so it is no cheaper and keeps two styling systems in the factory

8. test runner: Vitest (node environment for the API with supertest; jsdom with Testing Library for screens).
   - Why: One runner for server and client, uses the same transform as Vite (JSX/TS with no Babel), and needs no database or network, so it runs in the toolchain container.
   - Rejected: Node's built-in node:test (used by the earlier GIF-1 PR): no dependencies, but no JSX/DOM transform for component tests without extra loaders
