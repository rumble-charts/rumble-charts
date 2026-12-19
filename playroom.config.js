module.exports = {
    components: './es/index.mjs',
    outputPath: './storybook/playroom',

    // Static prop hints are derived from the library sources only - the default glob
    // would also pick up the spec and story files and offer their local stubs as
    // components. `npm run docs:playroom` goes through
    // `scripts/run-with-legacy-typescript.mjs`, which is what makes the docgen work at all
    // under TypeScript 7.
    typeScriptFiles: ['src/**/*.{ts,tsx}', '!src/**/*.spec.{ts,tsx}', '!src/**/*.stories.tsx', '!src/specs/**'],

    title: 'Rumble Charts Playroom',
    openBrowser: false,
    paramType: 'hash',
    exampleCode: `
<Chart layerWidth={600} layerHeight={400} minY={0} series={[{"data":[1,2,3]},{"data":[5,7,11]},{"data":[13,17,19]}]}>
  <Bars colors='set1' innerPadding='1%' groupPadding='2%' />
</Chart>
`.trim(),
    baseUrl: '/playroom/'
};
