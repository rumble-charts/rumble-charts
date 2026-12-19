/**
 * Emits ESM-flavoured declarations (`*.d.mts`) alongside the CommonJS ones.
 *
 * The package is `"type": "commonjs"`, so a plain `*.d.ts` is read as CommonJS-format
 * declarations. Pairing those with the ESM `es/*.mjs` build makes TypeScript report
 * "masquerading as CJS" (FalseCJS) for consumers on node16/nodenext resolution.
 *
 * A `.d.mts` file is ESM-format regardless of the package type, which fixes that. The
 * only transformation needed is on relative specifiers: declarations are emitted
 * extensionless (`from './Chart'`), which ESM resolution does not allow, so each is
 * rewritten to point at the matching `.mjs` file.
 */
import {existsSync} from 'node:fs';
import {readdir, readFile, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';

const TYPES_DIR = resolve('types');

const RELATIVE_SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*)(['"])(\.[^'"]*)\2/g;

async function walk(dir) {
    const entries = await readdir(dir, {withFileTypes: true});
    const files = await Promise.all(entries.map(entry => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            return walk(path);
        }
        return entry.name.endsWith('.d.ts') ? [path] : [];
    }));
    return files.flat();
}

function rewriteSpecifier(specifier, fileDir) {
    // `./helpers` -> `./helpers/index.mjs`, `./Chart` -> `./Chart.mjs`
    const target = resolve(fileDir, specifier);
    if (existsSync(target) && existsSync(join(target, 'index.d.ts'))) {
        return `${specifier}/index.mjs`;
    }
    return `${specifier}.mjs`;
}

const files = await walk(TYPES_DIR);

await Promise.all(files.map(async file => {
    const source = await readFile(file, 'utf8');
    const fileDir = dirname(file);
    const rewritten = source.replace(
        RELATIVE_SPECIFIER,
        (_match, keyword, quote, specifier) =>
            `${keyword}${quote}${rewriteSpecifier(specifier, fileDir)}${quote}`
    );
    await writeFile(file.replace(/\.d\.ts$/, '.d.mts'), rewritten);
}));

console.log(`Emitted ${files.length} *.d.mts declaration files`);
