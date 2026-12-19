# Road map

## Done

- [x] Write unit tests for graphics components
- [x] Make a first version of documentation with examples
- [x] Update to React 15.x
- [x] Update to lodash 4.x
- [x] Write unit tests for wrappers and helpers components
- [x] Update to React 16
- [x] Update to d3 4.x
- [x] Update to React 17
- [x] Refactor, move to Typescript and functional components
- [x] Update to React 19 and modernise the toolchain (Vite, Vitest, Biome, TypeScript 7, Storybook 11)

## Known issues / deferred

- [ ] **Replace `react-test-renderer`.** It is deprecated as of React 19 but still published and
  working. The 32 spec files use `findByType(Component)` in ~78 places, which asks "which rendered
  node came from this component" — a question the DOM cannot answer, so there is no mechanical port
  to Testing Library. Needs a deliberate rewrite of the spec helpers in `src/specs/`.
- [ ] **TypeScript 7 broke every tool that uses the legacy compiler API.** The `typescript` package
  now exports only `{version, versionMajorMinor}`; `ts.SyntaxKind`, `ts.createProgram` and friends
  moved to a new `typescript/ast` surface. Consequences:
  - `npm run docs:types` runs TypeDoc through `npx` against a pinned TypeScript 6.
  - Playroom cannot derive static prop hints (`typeScriptFiles` is disabled in
    `playroom.config.js`); it logs "Error parsing static types" and builds anyway.

    Both can be reverted once TypeDoc and `react-docgen-typescript` support TypeScript 7.
- [ ] **Adopt the React Compiler lint rules.** `eslint-plugin-react-hooks` v7 ships them and the
  codebase does not satisfy them yet — chiefly `Animate.tsx`, which writes refs during render.
- [ ] **`Animate.tsx` is not safe under concurrent rendering.** It assigns `prevPropsRef.current`
  during render and keys `useMemo`/`useEffect` on mutable refs. It works today, but it relies on
  render timing that StrictMode double-invocation and concurrent rendering do not guarantee.
- [ ] **`d3-cloud` is pinned to 1.x.** 2.x is ESM-only (`"type": "module"`, no `require` condition),
  which would break CommonJS consumers of the `cjs/` build.
- [ ] Support React ART
- [ ] Support morphing between graphics types (Pies <=> Bars)
- [ ] New graphic components (e.g. Geo, Candlesticks, RadarAxis (for radar charts))
- [ ] New interactive components (e.g. Tooltip, Legend, Locator, Zoom, Navigator)
- [ ] Number of ready-to-use charts (Line/Bar/PieChart, Histogram/ScatterPlot/etc, stock charts)
- [ ] Improve current components (Animate (initial state, delay), Pies, Ticks etc)
