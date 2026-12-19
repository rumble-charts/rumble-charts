import {defineConfig} from 'vite';

// `react` and every `d3-*` package stay external: they are peer/runtime dependencies
// and must not be inlined into the published build.
const externalModules = [/^react($|\/)/, /^d3-/];

export default defineConfig(({mode}) => {
    const test = mode === 'test';

    return {
        // The sources all import React explicitly and tsconfig sets `jsx: "react"`, which
        // Vite forwards to oxc: the classic transform compiles to `React.createElement`.
        // (An explicit `esbuild` block here would be ignored - Vite 8 transforms with oxc.)
        //
        // Under test, though, react-dom warns once per file that the app "is using an
        // outdated JSX transform", so the specs are compiled with the automatic runtime.
        // This affects only what vitest transforms; the published build stays classic.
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
            // `build:clear` removes `dist`, and `build:types` writes its declarations into
            // the same directory afterwards, so Vite must not clear anything itself.
            emptyOutDir: false,
            minify: false,
            // Small, and they point at real module files.
            sourcemap: true,
            outDir: 'dist',
            rollupOptions: {
                input: {index: 'src/index.ts', 'helpers/index': 'src/helpers/index.ts'},
                // Without lib mode Rollup would tree-shake the re-export-only entry
                // points down to empty files.
                preserveEntrySignatures: 'strict',
                external: externalModules,
                // The source module graph is preserved so that consumers can tree-shake
                // and deep-import (see the "exports" map).
                output: {
                    format: 'es',
                    dir: 'dist',
                    preserveModules: true,
                    preserveModulesRoot: 'src',
                    entryFileNames: '[name].js',
                    chunkFileNames: '[name].js'
                }
            }
        }
    };
});
