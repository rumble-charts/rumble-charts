module.exports = {
    components: './es/index.mjs',
    outputPath: './storybook/playroom',

    // NOTE: `typeScriptFiles` is unset because static prop hints cannot work under
    // TypeScript 7 anyway - Playroom's docgen (react-docgen-typescript) uses the legacy
    // TypeScript compiler API, which TypeScript 7 no longer ships. Playroom logs
    // "Error parsing static types" regardless of this option and then builds normally.
    // See ROADMAP.md.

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
