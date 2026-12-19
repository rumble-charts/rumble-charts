import {isFunction} from './isFunction.js';
import {isObject} from './isObject.js';
import {isUndefined} from './isUndefined.js';

type Attr<T, R> = R | ((args?: T) => R);

export function value<R = any, T = Record<string, any>>(attribute: Attr<T, R> | Attr<T, R>[], args?: T): R {
    if (Array.isArray(attribute)) {
        let result: any;
        for (let attr of attribute) {
            attr = isFunction(attr) ? attr(args) : attr;
            // Widened to `unknown` so that `isObject`/`in` can narrow it: the `in`
            // operator cannot be applied to the unresolved generic `R` directly.
            const candidate: unknown = attr;
            if (
                isObject(candidate) &&
                !Array.isArray(candidate) &&
                !('_owner' in candidate) &&
                !('props' in candidate)
            ) {
                result = {
                    ...candidate,
                    ...(result || {})
                };
            } else if (!isUndefined(attr) && attr !== null) {
                result = attr;
                break;
            }
        }
        return result;
    } else {
        return isFunction(attribute) ? attribute(args) : attribute;
    }
}
