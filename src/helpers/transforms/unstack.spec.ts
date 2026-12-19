import {generateRandomSeries} from '../generateRandomSeries.js';
import {normalizeSeries} from '../normalizeSeries.js';

import {stack} from './stack.js';
import {unstack} from './unstack.js';

const seriesObject = generateRandomSeries(10, 5, {type: 'object'});

describe('Transform unstack', () => {
    it('should unstack series data', () => {
        const {series} = unstack(stack(normalizeSeries({series: seriesObject})));
        expect(series).toEqual(seriesObject);
    });
});
