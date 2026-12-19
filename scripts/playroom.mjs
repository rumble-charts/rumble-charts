/**
 * Runs the Playroom CLI with a TypeScript 7 workaround, so that Playroom can derive its
 * static prop hints.
 *
 * Playroom reads prop types with `react-docgen-typescript`, which uses the legacy
 * TypeScript compiler API. `typescript@7` no longer ships it - the package exports only
 * `{version, versionMajorMinor}` - so merely importing `react-docgen-typescript` throws
 * `Cannot read properties of undefined (reading 'React')` while it builds its default
 * compiler options. Playroom catches that, logs "Error parsing static types." and then
 * builds without any hints.
 *
 * Playroom itself depends on `typescript@^5 || ^6`, so npm keeps a copy of the legacy API
 * in `node_modules/playroom/node_modules` (and if the root TypeScript ever satisfies that
 * range again, the same lookup finds the root copy instead). The resolve hook below points
 * `react-docgen-typescript`'s `require('typescript')` at whichever copy Playroom resolves,
 * leaving every other importer - the project itself included - on TypeScript 7.
 *
 * `npm overrides` cannot do this: `typescript` is a peer dependency of
 * `react-docgen-typescript`, and npm refuses to nest an overridden peer that the root
 * already satisfies.
 *
 * Arguments are passed straight through, so `node scripts/playroom.mjs build` and
 * `node scripts/playroom.mjs start` behave like the `playroom` binary.
 */
import {readFileSync} from 'node:fs';
import {createRequire, registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';

const require = createRequire(import.meta.url);
const manifestPath = require.resolve('playroom/package.json');
const playroomRequire = createRequire(manifestPath);
const legacyTypeScript = pathToFileURL(playroomRequire.resolve('typescript')).href;

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === 'typescript' && context.parentURL?.includes('/react-docgen-typescript/')) {
            return {url: legacyTypeScript, shortCircuit: true};
        }
        return nextResolve(specifier, context);
    }
});

const {bin} = JSON.parse(readFileSync(manifestPath, 'utf8'));
await import(new URL(bin.playroom, pathToFileURL(manifestPath)).href);
