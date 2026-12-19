import {graphicsComponent} from './specs/index.js';

import {Labels} from './Labels.js';

describe('Labels', () => {
    // TODO:
    // tests for:
    // - label, labelFormat

    graphicsComponent(Labels, {
        deepestTag: 'text',
        pointGroupClassName: 'dot',
        visibleProperties: {
            seriesVisible: ['g', 'series'],
            dotVisible: ['text']
        },
        attributesProperties: {
            seriesAttributes: ['g', 'series'],
            dotAttributes: ['text'],
            labelAttributes: ['text']
        },
        styleProperties: {
            seriesStyle: ['g', 'series'],
            groupStyle: ['g', 'dot'],
            dotStyle: ['text']
        }
    });
});
