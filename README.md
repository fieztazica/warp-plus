# warp-plus

## Install and build

Install dependencies with either package manager, then build:
```sh
npm install
npm run build
```

```sh
bun install
bun run build
```

## Run with Node.js

```sh
npm start -- --help
npm start -- add <client-id>
```

## Run with Bun

Use Bun to run the same built CLI:
```sh
bun dist/index.js --help
bun dist/index.js add <client-id>
```

## Run with Deno

Build the CLI first, then run its Deno entry point:
```sh
deno run --allow-net --allow-read dist/deno.js --help
deno run --allow-net --allow-read dist/deno.js add <client-id>
```

`--allow-net` permits the API request, and `--allow-read` lets the CLI read its package version.

## Install the CLI globally from this checkout

Build first, then link it with your preferred package manager:
```sh
npm link
warp-plus --help
# or
bun link
bun link warp-plus
warp-plus --help
# or
wp --help
```

Running with Node.js requires Node.js 18 or newer. Bun can run the built CLI directly.
