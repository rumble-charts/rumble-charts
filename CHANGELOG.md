## [6.0.1](https://github.com/rumble-charts/rumble-charts/compare/v6.0.0...v6.0.1) (2026-12-21)

### Security

Resolves 11 of the 13 advisories `npm audit` reported, including the only critical and the
only high one. All of them sit in **devDependencies** - the Playroom/webpack toolchain used
to build the docs - so no released version of `rumble-charts` ever exposed them to consumers;
the runtime dependencies are `d3-*` only. The published code is unchanged from 6.0.0.

The fixes are `overrides` on the vulnerable transitive packages, rather than
`npm audit fix --force`, which would have downgraded `storybook-addon-playroom` to 2.1.2 and
TypeDoc to 0.23.25:

* `sockjs` → `websocket-driver` 0.7.5 → **0.8.3**, clearing the critical advisory (eight
  denial-of-service and memory-exhaustion issues) and, with it, the `webpack-dev-server` chain
* `sockjs` → `uuid` 8.3.2 → **11.1.1**, clearing the high advisory. `sockjs` calls
  `require('uuid').v4()` without a `buf` argument, so it was never reachable in practice
* `renderkid` → `css-select` 4.3.0 → **7.0.0** (bringing `css-what` 8.1.0 and `nth-check`
  3.0.1), clearing the `pretty-error` → `html-webpack-plugin` chain

### Known remaining advisories

Two moderate `minimatch` advisories remain, through TypeDoc's nested `minimatch` 10.2.6.
They cannot be fixed yet: the vulnerable range is `7.0.0 - 11.0.7`, so every 10.x release is
affected, and TypeDoc 0.28.20 crashes on `minimatch` 11 with
`mini.matchOne is not a function`. Both are reachable only through attacker-controlled glob
patterns, and TypeDoc only globs this repo's own sources at docs-build time.

# [6.0.0](https://github.com/rumble-charts/rumble-charts/compare/v5.0.0...v6.0.0) (2026-12-21)

### Features and highlights

* Supports **React 19** (and keeps React 18 support). For React 17, use `rumble-charts` 4.x
* `helpers` is now actually exported from the package root — `import {helpers} from 'rumble-charts'`
  works as the README has always documented. Helpers can also be deep-imported via
  `rumble-charts/helpers`
* Added a proper `exports` map with condition-specific types, so `.` and `./helpers` resolve
  correctly for both bundlers and Node — verified with `@arethetypeswrong/cli` against its
  `esm-only` profile
* The package is now **ESM-only**: a single `dist/` of ES modules with their `.d.ts`
  declarations and source maps, replacing the old `es/` + `cjs/` pair
* Source maps are published for the build, and the source module graph is preserved, so named
  imports tree-shake (`sideEffects: false`)

### Breaking changes

* **React 17 is no longer supported** — the peer range is `^18.0.0 || ^19.0.0`
* **The package is ESM-only.** `require()` of it works only on Node versions with
  `require(esm)` support, which is why `engines.node` is now **>=24**. Bundlers and browsers
  are unaffected
* The dual `es/` and `cjs/` builds are gone, replaced by `dist/`. Deep imports that referenced
  those paths directly need updating; the `exports` map covers the supported entry points
  (`rumble-charts` and `rumble-charts/helpers`)
* `helpers.random(lower, upper)` now returns a value in `[lower, upper]`. It previously
  computed `lower + random * upper`, so e.g. `random(1, 100)` could return up to `101`.
  Called with a single argument the range is `[0, lower]`, matching lodash's `random`
* `Cloud` no longer accepts `timeInterval`. d3-cloud 2.x lays words out through a strategy
  generator and no longer takes a time budget. A custom `spiral` function keeps working — it
  is adapted onto the new strategy API
* React 19 dropped its UMD build, so the CDN entry point is now an ES module
  (see the README for an `esm.sh` import map)

### Tooling

* Toolchain replaced: **Vite** (was Rollup), **Vitest** (was Jest), **Biome** (was ESLint),
  **TypeScript 7** (was 4.7), **Storybook 11** (was 6.5), Playroom 1.x
* Babel and PostCSS were removed entirely — neither is needed any more
* `d3-cloud` upgraded to 2.x; its local typings replace `@types/d3-cloud`, which referenced a
  `d3` module that was never a dependency and mistyped the word `style` as a string
* `random()` uses the Web Crypto API on every platform, removing the `require('crypto')`
  branch and the build-time string replacement that patched it

# [5.0.0](https://github.com/rumble-charts/rumble-charts/compare/v4.0.0...v5.0.0) (2022-07-17)



# [4.0.0](https://github.com/rumble-charts/rumble-charts/compare/v3.1.2...v4.0.0) (2021-08-27)

### Features and highlights

* Supports React 17 (for older React versions, use `rumble-charts` 3.x)
* Code rewritten as TypeScript (with typings) and functional react components
* Updated documentation (still in progress):
  * Use Storybook for documentation and examples: [https://rumble-charts.github.io/](https://rumble-charts.github.io/)
  * Playground (playroom): [https://rumble-charts.github.io/playroom/](https://rumble-charts.github.io/playroom/)
  * TypeDoc: [https://rumble-charts.github.io/typedoc/](https://rumble-charts.github.io/typedoc/)
* `<Chart>` supports percents for props `width` and `height` and is responsive by default
  (in this case, props `layerWidth` and `layerHeight` should be defined)
* `<Title>` has a new prop `textAnchor` to define an alignment: "start", "middle" or "end".
* `<Animate>` has a new prop `onCancel` to track animation cancellation (on the component unmount or re-render).
