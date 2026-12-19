import type {ReactElement} from 'react';
import type {ReactTestRenderer, TestRendererOptions} from 'react-test-renderer';

import {act, create as testRendererCreate} from 'react-test-renderer';

/**
 * Drop-in replacement for `react-test-renderer`'s `create`.
 *
 * Since React 18 the initial mount, as well as every `update()`/`unmount()` call,
 * has to be wrapped in `act()`, otherwise nothing is flushed and `renderer.root`
 * throws "Can't access .root on unmounted test renderer".
 *
 * This wrapper applies `act()` around all of them, so the specs can keep using
 * the plain synchronous API.
 */
export function create(element: ReactElement, options?: TestRendererOptions): ReactTestRenderer {
    let renderer!: ReactTestRenderer;

    act(() => {
        renderer = testRendererCreate(element, options);
    });

    const {update, unmount} = renderer;

    renderer.update = (nextElement: ReactElement) => {
        act(() => {
            update.call(renderer, nextElement);
        });
    };

    renderer.unmount = () => {
        act(() => {
            unmount.call(renderer);
        });
    };

    return renderer;
}

export {act} from 'react-test-renderer';
export type {ReactTestInstance, ReactTestRenderer} from 'react-test-renderer';
