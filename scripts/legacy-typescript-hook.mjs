/**
 * Points the legacy TypeScript compiler API at the `typescript-6` dev dependency.
 *
 * `typescript@7` dropped the JavaScript compiler API: the package now exports only
 * `{version, versionMajorMinor}`, while `ts.SyntaxKind`, `ts.createProgram` and friends live
 * behind a new `typescript/ast` surface. Two doc tools still use the old API and crash on it:
 *
 * - TypeDoc (`npm run docs:types`) - tracked in TypeStrong/typedoc#3098.
 * - `react-docgen-typescript`, which Playroom uses to derive its static prop hints. Merely
 *   importing it throws `Cannot read properties of undefined (reading 'React')` while it builds
 *   its default compiler options; Playroom catches that, logs "Error parsing static types." and
 *   then builds without any hints.
 *
 * So the repo keeps a second, aliased copy of the compiler - `typescript-6` in
 * `devDependencies` - and this hook hands it to those two packages only. Everything else, the
 * project's own `tsc` included, stays on TypeScript 7.
 *
 * `npm overrides` cannot do this: npm dedupes a `typescript` peer to the copy already at the
 * root and refuses to nest a second one, whatever the override says. The overrides in
 * `package.json` only keep npm's peer check quiet; this hook is what actually routes the import.
 *
 * Registered through `NODE_OPTIONS=--import` by `scripts/run-with-legacy-typescript.mjs`, so
 * that it also applies to the child processes those CLIs fork.
 *
 * Delete this file, the runner, the `typescript-6` dependency and the overrides once both
 * packages support TypeScript 7.
 */
import {createRequire, registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';

const require = createRequire(import.meta.url);
const legacyTypeScript = pathToFileURL(require.resolve('typescript-6')).href;

const LEGACY_CONSUMERS = ['/typedoc/', '/react-docgen-typescript/'];

registerHooks({
    resolve(specifier, context, nextResolve) {
        const parentURL = context.parentURL;
        if (specifier === 'typescript' && parentURL && LEGACY_CONSUMERS.some(name => parentURL.includes(name))) {
            return {url: legacyTypeScript, shortCircuit: true};
        }
        return nextResolve(specifier, context);
    }
});
