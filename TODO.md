# Release checklist

1. Make changes
2. Commit those changes
3. Pull all the tags
4. `npm version [patch|minor|major]`
5. Push (`git push --follow-tags`)
6. `npm publish`

`npm run all` (lint, typecheck, test, build, docs) runs as part of `npm run release:*`.

# Known technical issues

- **TypeScript 7 dropped the legacy compiler API, and two doc tools still need it.** The
  `typescript` package now exports only `{version, versionMajorMinor}`; `ts.SyntaxKind`,
  `ts.createProgram` and friends moved to a new `typescript/ast` surface. TypeDoc
  ([TypeStrong/typedoc#3098](https://github.com/TypeStrong/typedoc/issues/3098)) and
  `react-docgen-typescript` (which Playroom uses for its static prop hints) have not been ported.

  Until they are, the repo keeps a second, aliased copy of the compiler - `typescript-6` in
  `devDependencies` - and hands it to those two packages only, through the resolve hook in
  `scripts/legacy-typescript-hook.mjs`. `npm overrides` cannot do this on its own: npm dedupes a
  `typescript` peer to the copy at the root and refuses to nest a second one, so the overrides in
  `package.json` only keep its peer check quiet.

  To revert: drop `typescript-6`, the two `overrides` entries, both files in `scripts/` named above,
  and point `docs:types` / `docs:playroom` / `start:playroom` back at the `typedoc` and `playroom`
  binaries.

- **Two moderate `minimatch` advisories cannot be fixed while TypeDoc is on the legacy API.**
  TypeDoc requires `minimatch ^10.2.5`, and the advisory range (`7.0.0 - 11.0.7`) covers every
  10.x release, so there is no patched version it can consume. Forcing `minimatch` 11 through an
  override makes TypeDoc 0.28.20 crash with `mini.matchOne is not a function`. Both advisories
  need attacker-controlled glob patterns, and TypeDoc only globs this repo's own sources at
  docs-build time, so they are accepted for now - revisit when TypeDoc supports `minimatch` 11.

  The other advisories in that audit are pinned to patched versions by the `overrides` block:
  `websocket-driver` and `uuid` under `sockjs`, and `css-select` under `renderkid`. Note that
  `css-select` 7 is ESM-only while `renderkid` requires it from CommonJS - that only works
  because this repo is on Node 24, where `require(esm)` is enabled. Also note that a *scoped*
  override is silently ignored when its parent key also carries a `$`-reference, which is why
  the `minimatch` attempt had to be top-level.

- **The React Compiler rules come from a Biome nursery rule.** `useReactCompiler` runs the compiler
  over `src/`, which is what `eslint-plugin-react-hooks` v7 used to do here - it replaced that
  plugin, ESLint and the four `@babel/*` packages that only existed to parse for it. Nursery rules
  are not stable, so a Biome bump can change its diagnostics; the two suppressions in `Bars.tsx`
  and the one in `Cloud.tsx` are the only places that would notice.

  It anchors a diagnostic on the offending expression rather than on the `useMemo` call, so a memo
  that needs silencing takes two comments - one for `useExhaustiveDependencies` above the hook, one
  for `useReactCompiler` above the reference inside it.

# Docs still to write

- Guides
  - ~~Introduction~~
  - ~~Installation~~
  - ~~Getting started~~
  - Advanced
- Examples
- Recipes
- Components
  - ~~Chart~~
  - Graphics
  - Wrappers

- Think, is it possible to group props in args table and hide the common/shared props
