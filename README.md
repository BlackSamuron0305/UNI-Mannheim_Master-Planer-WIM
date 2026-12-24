# UNI Mannheim Master Planer (WIM)

A module planner for master's students at the University of Mannheim.
Put the modules of your programme into semesters, by choosing a semester
next to a module or by dragging it, and see how far each requirement is.
The plan is stored in the browser only. The first programme is M.Sc.
Business Informatics (Wifo); the module data comes from the official
module catalogues in `Modul-Catalogues/`.

This is a private project and not a page of the University of Mannheim.

## Getting started

Requires Node 22.12 or newer.

```bash
npm install
npm run dev      # start the dev server
npm run test     # run the test suite (vitest)
npm run lint     # oxlint
npm run build    # typecheck (tsc -b) and build for production
```

## Adding a program

1. Add a catalog under `src/data/catalog/` and register it in `src/data/catalog/index.ts`.
   Module codes must be unique across all catalogs, and each module's
   `sourceCatalog` must match the key it is registered under.
2. Add a program definition under `src/data/programs/` and list it in
   `src/data/programs/index.ts`. From the second program on, the start
   page asks which one to open. Group rules support ECTS/count bounds,
   `tagRequirements`, and `caps` (limit how many ECTS from a source
   catalog or tag count toward the group).
3. Add data tests like `src/data/programs/wifo.test.ts`: pool sizes,
   exclusions, and group targets summing to the program total.

## Movement

A module that is planned or moved glides to its place (`src/lib/useGlide.ts`),
sums run to their new value (`Num`, `Bar` and `global.css`). Times and the
curve are variables in `global.css`. With "reduce motion" switched on in the
system nothing moves.

## Deployment

The app is a static bundle with no runtime configuration. The
`Dockerfile` builds it and serves `dist/` with nginx (`nginx.conf` sets the
security headers and the caching). The program is in the hash of the
address (`/#/wifo`), so the server needs no routes.

```bash
docker build -t wim-master-planner .
docker run --rm -p 8080:80 wim-master-planner
```

CI (`.github/workflows/ci.yml`) runs lint, build, and tests on every
push and pull request to `main`, and builds and smoke-tests the Docker
image on `main`.
