/**
 * Runs a package's CLI with `scripts/legacy-typescript-hook.mjs` registered.
 *
 *     node scripts/run-with-legacy-typescript.mjs <package> [...args]
 *
 * The hook goes in through `NODE_OPTIONS` rather than a plain `--import`, because both CLIs this
 * runner serves fork or spawn further Node processes (TypeDoc's `bin/typedoc` forks `dist/cli.js`)
 * and only an environment variable reaches those. Setting it here instead of inline in the npm
 * script keeps the scripts working on Windows too.
 */
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname, resolve as resolvePath} from 'node:path';
import {fileURLToPath} from 'node:url';

const [packageName, ...args] = process.argv.slice(2);
if (!packageName) {
    console.error('Usage: node scripts/run-with-legacy-typescript.mjs <package> [...args]');
    process.exit(1);
}

const require = createRequire(import.meta.url);
const manifestPath = require.resolve(`${packageName}/package.json`);
const {bin} = JSON.parse(await import('node:fs/promises').then(fs => fs.readFile(manifestPath, 'utf8')));
const binPath = resolvePath(dirname(manifestPath), typeof bin === 'string' ? bin : bin[packageName]);

const hookPath = fileURLToPath(new URL('./legacy-typescript-hook.mjs', import.meta.url));

const child = spawn(process.execPath, [binPath, ...args], {
    stdio: 'inherit',
    env: {
        ...process.env,
        NODE_OPTIONS: [process.env.NODE_OPTIONS, `--import ${JSON.stringify(hookPath)}`].filter(Boolean).join(' ')
    }
});

child.on('exit', (code, signal) => {
    if (signal) {
        process.kill(process.pid, signal);
    } else {
        process.exit(code ?? 0);
    }
});
