# <img src="https://raw.githubusercontent.com/rumble-charts/rumble-charts/master/images/logo.png" alt="Logo" width="48" height="48" /> rumble-charts

[![Support Ukraine](https://img.shields.io/badge/Support-Ukraine-FFD500?style=flat&labelColor=005BBB)](https://opensource.fb.com/support-ukraine)
[![Node.js CI](https://github.com/rumble-charts/rumble-charts/actions/workflows/node.js.yml/badge.svg)](https://github.com/rumble-charts/rumble-charts/actions/workflows/node.js.yml)
[![CodeQL](https://github.com/rumble-charts/rumble-charts/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/rumble-charts/rumble-charts/actions/workflows/codeql-analysis.yml)
[![codecov](https://codecov.io/gh/rumble-charts/rumble-charts/branch/master/graph/badge.svg)](https://codecov.io/gh/rumble-charts/rumble-charts)

[![npm](https://img.shields.io/npm/v/rumble-charts.svg)](https://www.npmjs.com/package/rumble-charts)
[![npm downloads](https://img.shields.io/npm/dm/rumble-charts.svg)](https://www.npmjs.com/package/rumble-charts)
[![Types](https://img.shields.io/npm/types/rumble-charts.svg)](https://www.npmjs.com/package/rumble-charts)
[![Bundle size](https://deno.bundlejs.com/?q=rumble-charts&badge)](https://bundlejs.com/?q=rumble-charts)

React components for building composable and flexible charts to visualize your data.

It's based on D3.js under the hood, but most of the time you will not feel that.

## Requirements

- **React** 18 or 19 (`react` and `react-dom` are peer dependencies)
- **Node.js** 24+ (`engines.node`) — the package is ESM-only, so `require()`-ing it relies on
  Node's `require(esm)` support. Bundlers and browsers are unaffected

## Real-world examples

![Pie Charts](./docs/images/05.png)

![Bar Charts](./docs/images/07.png)

![Line Chart](./docs/images/03.png)

## Documentation

Storybook covers every component, and each example is live editable on its "Playroom" tab.

- Guides and components — [https://rumble-charts.github.io](https://rumble-charts.github.io)
- API reference (TypeDoc) — [https://rumble-charts.github.io/typedoc/](https://rumble-charts.github.io/typedoc/)

## Demo / live edit

[https://rumble-charts.github.io/playroom/](https://rumble-charts.github.io/playroom/)

## Installation

### NPM

```bash
npm install --save rumble-charts
```

`rumble-charts` is an ESM-only package and needs Node 24 or newer. CommonJS consumers
can still `require()` it, and any bundler handles it directly.

### CDN

React 19 no longer publishes a UMD build, so the browser entry point is a module. `esm.sh`
resolves React and the `d3-*` dependencies for you:

```html
<script type='module'>
  import {Chart, Bars} from 'https://esm.sh/rumble-charts';
</script>
```

To keep a single React copy across every import, pin it with an import map:

```html
<script type='importmap'>
  {
    "imports": {
      "react": "https://esm.sh/react@19",
      "react-dom": "https://esm.sh/react-dom@19",
      "rumble-charts": "https://esm.sh/rumble-charts?external=react,react-dom"
    }
  }
</script>
```

## Usage

Just include it:

```javascript
import {
  // main component
  Chart,
  // graphs
  Bars, Cloud, Dots, Labels, Lines, Pies, RadialLines, Ticks, Title,
  // wrappers
  Layer, Animate, Transform, Handlers,
  // helpers
  helpers, DropShadow, Gradient
} from 'rumble-charts';
```

The package ships ES modules with TypeScript declarations. The source module graph is
preserved and the package is marked `sideEffects: false`, so named imports tree-shake.
Helpers can also be deep-imported on their own:

```javascript
import {normalizeSeries, transform} from 'rumble-charts/helpers';
```

And use:

```jsx
const series = [{
  data: [1, 2, 3]
}, {
  data: [5, 7, 11]
}, {
  data: [13, 17, 19]
}];

<Chart width={600} height={250} series={series} minY={0} maxY={20}>
  <Bars innerPadding={5} groupPadding={10} />
  <Lines />
  <Dots />
</Chart>;
```

Result:

![Combined Chart](./docs/images/08.png)

## Development

```bash
npm ci                 # install
npm test               # vitest + coverage
npm run lint           # biome (lint + format check + React Compiler rules)
npm run typecheck
npm run build          # dist/ (ESM + declarations)
npm run check:exports  # are-the-types-wrong, esm-only profile
npm run docs           # storybook + playroom + typedoc -> storybook/
npm start              # storybook + playroom, in watch mode
```

`npm run all` chains all of the above and is what the `release:*` scripts run.

## [Changelog](CHANGELOG.md)

## [Road map](ROADMAP.md)

## License

MIT
