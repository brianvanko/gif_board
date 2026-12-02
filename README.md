# gifboard

Requires Node 24 (`nvm use` reads `.nvmrc`).

    npm ci

Run the tests (no MongoDB or network needed):

    npm test

Build the CSS (Dart Sass, Bootstrap from npm, no bower):

    npm run build:css

MongoDB must be running for `npm start`:

    mongod
    npm start

The old gulp / Babel 5 client build is not supported on Node 24 and is replaced in a later step of the modernisation (see `docs/stack-decisions.md`).

# todo

Add image upload
