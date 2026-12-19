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

- **`d3-cloud` is pinned to 1.x.** 2.x is ESM-only (`"type": "module"`, no `require` condition),
  which would break CommonJS consumers of the `cjs/` build.

- **ESLint runs alongside Biome just for the React Compiler rules,** which Biome has no equivalent
  of. `eslint.config.mjs` adds `eslint-plugin-react-hooks` v7 and nothing else. Two version
  ceilings come with it, and both lift the day Biome ships those rules:

  - The parser is `@babel/eslint-parser`, not `typescript-eslint`, which peers on
    `typescript <6.1.0` and would drag a second legacy compiler into the lint step. The rules need
    a syntax tree, not type information, and Babel is what the plugin parses with internally.
  - That caps ESLint at 9: `@babel/eslint-parser@7` hands ESLint 10 a scope manager it rejects
    (`scopeManager.addGlobals is not a function`), and `@babel/eslint-parser@8` wants
    `@babel/core@8` at the root, where it shadows the `@babel/core@7` that Playroom's `babel-loader`
    shares with Playroom's own Babel 7 presets - which breaks `npm run docs:playroom`.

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
