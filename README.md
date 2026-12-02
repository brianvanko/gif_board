# gifboard

## Setup (Node 24)

    nvm use          # reads .nvmrc (24)
    npm ci

## Checks

    npm test             # vitest run, no MongoDB needed
    npm run build:css    # Dart Sass, writes public/css/main.css

## Run

MongoDB should be running (`mongod`), then:

    npm start            # babel-node api.js

Note: the old gulp/browserify client build does not run on Node 24. It stays
broken until step 8 of the stack migration replaces it with Vite. See
docs/stack-decisions.md for the target stack.

# todo

Add image upload
