# Release checklist

1. Make changes
2. Commit those changes
3. Pull all the tags
4. `npm version [patch|minor|major]`
5. Push (`git push --follow-tags`)
6. `npm publish`

`npm run all` (lint, typecheck, test, build, docs) runs as part of `npm run release:*`.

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
