import {isObject} from './isObject.js';
import {isFunction} from './isFunction.js';

export function isPlainObject(value: unknown): value is Record<string, any> {
    return isObject(value) && !Array.isArray(value) && !isFunction(value) && value !== null;
}
