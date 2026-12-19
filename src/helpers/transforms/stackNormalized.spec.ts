import {normalizeSeries} from '../normalizeSeries.js';
import {stackNormalized} from './stackNormalized.js';
import {stack} from './stack.js';

const series = [{data: [1, 2, 3, 4]}, {data: [2, 3, 4, 1]}, {data: [4, 3, 2, 1]}];

describe('Transform stackNormalized', () => {
    it('should be just a shortcut for stack transform', () => {
        expect(stackNormalized(normalizeSeries({series}))).toEqual(stack(normalizeSeries({series}), {normalize: true}));
    });
});
