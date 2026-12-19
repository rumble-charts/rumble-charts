/**
 * ESLint is here for one job: the React Compiler rules from `eslint-plugin-react-hooks` v7.
 *
 * Biome owns the rest of `npm run lint` - formatting, style, general correctness - and has no
 * equivalent of the compiler rules (`refs`, `purity`, `set-state-in-render`, `immutability`, ...),
 * which read a component the way React Compiler does and reject patterns that only happen to work
 * under the current render timing.
 *
 * Parsing goes through `@babel/eslint-parser` rather than `typescript-eslint`, which peers on
 * `typescript <6.1.0` and would pull a second, legacy copy of the compiler into the lint step
 * (see `scripts/legacy-typescript-hook.mjs`). These rules need a syntax tree, not type
 * information, and Babel is what the plugin parses with internally anyway. That parser is also
 * what holds ESLint at 9 - see "Known technical issues" in TODO.md.
 */
import reactHooks from 'eslint-plugin-react-hooks';
import babelParser from '@babel/eslint-parser';

export default [
    {
        ignores: ['cjs/', 'coverage/', 'es/', 'helpers/', 'storybook/', 'types/', 'umd/']
    },
    {
        ...reactHooks.configs.flat['recommended-latest'],
        files: ['src/**/*.{ts,tsx}', '.storybook/**/*.{ts,tsx,mts}'],
        languageOptions: {
            parser: babelParser,
            sourceType: 'module',
            parserOptions: {
                requireConfigFile: false,
                babelOptions: {
                    configFile: false,
                    browserslistConfigFile: false,
                    // `@babel/preset-typescript` only turns JSX on for `.tsx` when Babel resolves
                    // the file itself; ESLint hands it the source, so enable the syntax outright.
                    // The TypeScript plugin still disambiguates `<T>(x) => x` in plain `.ts`.
                    presets: ['@babel/preset-typescript'],
                    plugins: ['@babel/plugin-syntax-jsx']
                }
            }
        }
    }
];
