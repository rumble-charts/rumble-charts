import type * as transformsNs from './transforms';
import type {NormalizedSeriesProps, TransformMethod} from '../types';
import {isString} from './isString';
import {isFunction} from './isFunction';
import {isObject} from './isObject';
import {reverse} from './transforms/reverse';
import {rotate} from './transforms/rotate';
import {sort} from './transforms/sort';
import {stack} from './transforms/stack';
import {stackNormalized} from './transforms/stackNormalized';
import {transpose} from './transforms/transpose';
import {unstack} from './transforms/unstack';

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
