# [6.0.0](https://github.com/rumble-charts/rumble-charts/compare/v5.0.0...v6.0.0) (2026-12-18)

### Features and highlights

* Supports **React 19** (and keeps React 18 support). For React 17, use `rumble-charts` 4.x
* `helpers` is now actually exported from the package root — `import {helpers} from 'rumble-charts'`
  works as the README has always documented. Helpers can also be deep-imported via
  `rumble-charts/helpers`
* Added a proper `exports` map with condition-specific types, so `.` and `./helpers` resolve
  correctly under node10, node16 (from both CJS and ESM) and bundler resolution — verified
  with `@arethetypeswrong/cli`
* ESM-format declarations (`*.d.mts`) are published alongside the CommonJS ones, so
  TypeScript no longer sees the ESM build as "masquerading as CJS"
* The ES build is emitted as `.mjs`, which makes native `import` from Node work. Previously
  `es/*.js` contained ES module syntax in files Node treats as CommonJS
* Source maps are now published for the `es/` and `cjs/` builds

### Breaking changes

* **React 17 is no longer supported** — the peer range is `^18.0.0 || ^19.0.0`
* **Node.js 22+** is required to build the project (the published package itself is unaffected)
* `helpers.random(lower, upper)` now returns a value in `[lower, upper]`. It previously
  computed `lower + random * upper`, so e.g. `random(1, 100)` could return up to `101`.
  Called with a single argument the range is `[0, lower]`, matching lodash's `random`
* The ES build moved from `es/*.js` to `es/*.mjs`. Deep imports that referenced the old
  paths directly need updating; the `exports` map covers the supported entry points

### Tooling

* Toolchain replaced: **Vite** (was Rollup), **Vitest** (was Jest), **Biome** (was ESLint),
  **TypeScript 7** (was 4.7), **Storybook 11** (was 6.5), Playroom 1.x
* Babel and PostCSS were removed entirely — neither is needed any more
* `random()` uses the Web Crypto API on every platform, removing the `require('crypto')`
  branch and the build-time string replacement that patched it
* Local typings replace `@types/d3-cloud`, which referenced a `d3` module that was never
  a dependency and mistyped the word `style` as a string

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
