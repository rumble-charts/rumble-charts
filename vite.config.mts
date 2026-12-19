import terser from '@rollup/plugin-terser';
import {defineConfig} from 'vite';

// For es/cjs, `react` and every `d3-*` package stay external: they are peer/runtime
// dependencies and must not be inlined into the published bundles.
// The UMD bundle keeps only `react` external so that it stays self-contained for
// the `<script src="...rumble-charts.min.js">` CDN usage documented in the README.
const externalModules = [/^react($|\/)/, /^d3-/];
const externalUmd = [/^react($|\/)/];

export default defineConfig(({mode}) => {
    const umd = mode === 'umd';
    const test = mode === 'test';

    return {
        // The sources all import React explicitly and tsconfig sets `jsx: "react"`, which
        // Vite forwards to oxc: the classic transform compiles to `React.createElement` and
        // therefore needs only the `React` global in the UMD bundle (no jsx-runtime).
        // (An explicit `esbuild` block here would be ignored - Vite 8 transforms with oxc.)
        //
        // Under test, though, react-dom warns once per file that the app "is using an
        // outdated JSX transform", so the specs are compiled with the automatic runtime.
        // This affects only what vitest transforms; the published bundles stay classic.
        oxc: test ? {jsx: {runtime: 'automatic'}} : undefined,

        test: {
            globals: true,
            // @testing-library/react renders through react-dom, which needs a DOM.
            environment: 'happy-dom',
            setupFiles: ['./vitest.setup.ts'],
            include: ['src/**/*.spec.{ts,tsx}'],
            clearMocks: true,
            coverage: {
                // istanbul (not v8) to keep parity with the historical coverage numbers.
                provider: 'istanbul',
                enabled: true,
                reportsDirectory: 'coverage',
                include: ['src/**'],
                // `src/specs` holds the spec helpers and the test renderer, which
                // `tsconfig.build.json` already excludes from the published package.
                exclude: ['src/**/*.spec.{ts,tsx}', 'src/**/*.stories.tsx', 'src/specs/**'],
                thresholds: {
                    branches: 90,
                    functions: 99,
                    lines: 98,
                    statements: 98
                }
            }
        },

        build: {
            // `build:clear` removes the output directories and the two passes write to
            // three different places, so Vite must not clear anything itself.
            emptyOutDir: false,
            minify: false,
            // Source maps ship for es/cjs (small, and they point at real module files).
            // The UMD maps are ~1MB because d3 is inlined, so they are skipped.
            sourcemap: !umd,
            outDir: umd ? 'umd' : 'es',
            // `build.lib` is used only for UMD. In lib mode Vite derives the output
            // filenames itself and ignores `entryFileNames`/`chunkFileNames`, which the
            // es build needs in order to emit `.mjs`.
            lib: umd ? {entry: {'rumble-charts': 'src/index.ts'}, name: 'RumbleCharts', formats: ['umd']} : undefined,
            rollupOptions: {
                input: umd ? undefined : {index: 'src/index.ts', 'helpers/index': 'src/helpers/index.ts'},
                // Without lib mode Rollup would tree-shake the re-export-only entry
                // points down to empty files.
                preserveEntrySignatures: 'strict',
                external: umd ? externalUmd : externalModules,
                output: umd
                    ? [
                          // A single self-contained file, plus a minified twin.
                          {
                              format: 'umd',
                              dir: 'umd',
                              name: 'RumbleCharts',
                              entryFileNames: 'rumble-charts.js',
                              globals: {react: 'React'}
                          },
                          {
                              format: 'umd',
                              dir: 'umd',
                              name: 'RumbleCharts',
                              entryFileNames: 'rumble-charts.min.js',
                              globals: {react: 'React'},
                              plugins: [terser()]
                          }
                      ]
                    : [
                          // The source module graph is preserved so that consumers can
                          // tree-shake and deep-import (see the "exports" map).
                          //
                          // `.mjs` because the package is `"type": "commonjs"`: a `.js`
                          // file holding ESM is misparsed by Node and by any bundler
                          // that trusts the extension (Playroom's webpack, for one).
                          {
                              format: 'es',
                              dir: 'es',
                              preserveModules: true,
                              preserveModulesRoot: 'src',
                              entryFileNames: '[name].mjs',
                              chunkFileNames: '[name].mjs'
                          },
                          {
                              format: 'cjs',
                              dir: 'cjs',
                              exports: 'named',
                              preserveModules: true,
                              preserveModulesRoot: 'src',
                              entryFileNames: '[name].js',
                              chunkFileNames: '[name].js'
                          }
                      ]
            }
        }
    };
});
