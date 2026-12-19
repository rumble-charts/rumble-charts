# Road map

What we want `rumble-charts` to be able to draw, and how we want it to feel to use. Engineering
chores and known technical debt live in [TODO.md](TODO.md).

## Now

- **Finish the documentation.** Storybook covers the components; the guides, examples and recipes
  are still thin. See "Docs still to write" in [TODO.md](TODO.md).
- **Improve the components we already have.** `Animate` needs an initial state and a start delay,
  `Pies` and `Ticks` need more control over labels and layout.

## Next

- **Ready-to-use charts.** A `<LineChart>` / `<BarChart>` / `<PieChart>` layer for people who want
  a chart rather than a chart toolkit, plus the usual composites: histogram, scatter plot, stock
  chart.
- **Interactive components.** `Tooltip`, `Legend`, `Locator`, `Zoom` and `Navigator`, built on the
  same declarative wrapper model as `Handlers`.
- **More graphics.** `Candlesticks`, `Geo`, and a `RadarAxis` to go with the existing radial
  components.

## Later

- **Morphing between graphics types**, so a `<Pies>` can become `<Bars>` and back without the chart
  being torn down and rebuilt.
- **React ART support**, as an alternative to the SVG renderer.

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
- [x] Replace the deprecated `react-test-renderer` with `@testing-library/react`
- [x] Adopt the React Compiler lint rules and make `Animate` safe under concurrent rendering
