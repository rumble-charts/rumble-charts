import type * as transformsNs from './transforms/index.js';
import type {NormalizedSeriesProps, TransformMethod} from '../types.js';
import {isString} from './isString.js';
import {isFunction} from './isFunction.js';
import {isObject} from './isObject.js';
import {reverse} from './transforms/reverse.js';
import {rotate} from './transforms/rotate.js';
import {sort} from './transforms/sort.js';
import {stack} from './transforms/stack.js';
import {stackNormalized} from './transforms/stackNormalized.js';
import {transpose} from './transforms/transpose.js';
import {unstack} from './transforms/unstack.js';

type TransformFunc = (props: NormalizedSeriesProps, options?: any) => NormalizedSeriesProps;

// Named rather than a namespace import, so bundlers can see which transforms are reachable. The
// key type is still derived from the `./transforms` barrel that `TransformMethod` is built from, so
// adding a transform without registering it here is a compile error instead of a silent no-op.
const transforms: Record<keyof typeof transformsNs, TransformFunc> = {
    reverse,
    rotate,
    sort,
    stack,
    stackNormalized,
    transpose,
    unstack
};

export function transform(
    props: NormalizedSeriesProps,
    method: TransformMethod | TransformMethod[],
    options: any = undefined
): NormalizedSeriesProps {
    const methods = Array.isArray(method) ? method : [method];

    let result = props;
    for (const method of methods) {
        if (isString(method)) {
            const transformFunc = transforms[method];
            if (isFunction(transformFunc)) {
                result = {...result, ...transformFunc(result, options)};
            }
        } else if (isFunction(method)) {
            result = {...result, ...method(result, options)};
        } else if (isObject(method)) {
            result = transform(result, method.method, method.options);
        }
    }
    return result;
}
