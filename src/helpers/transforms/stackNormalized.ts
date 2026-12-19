import type {NormalizedSeriesProps} from '../../types.js';

import {stack} from './stack.js';

export function stackNormalized(props: NormalizedSeriesProps): NormalizedSeriesProps {
    return stack(props, {
        normalize: true
    });
}
