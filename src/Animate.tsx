import type {ReactElement, ReactNode} from 'react';
import type {Timer} from 'd3-timer';
import type {CommonProps} from './types.js';

import React, {useEffect, useRef, useState} from 'react';
import {timer} from 'd3-timer';
import {interpolate as d3Interpolate} from 'd3-interpolate';

import {
    eases,
    isFunction,
    isString,
    isUndefined,
    normalizeSeries,
    omit,
    omitBy,
    pick,
    proxyChildren
} from './helpers/index.js';

export type AnimateProps = {
    interpolateProps?: Array<keyof CommonProps>;
    duration?: number;
    logFPS?: boolean;
    ease?: ((num: number) => number) | keyof typeof eases;
    className?: string;
    children: ReactNode;
    tag?: string;
    onStart?: () => void;
    onEnd?: () => void;
    onCancel?: () => void;
} & CommonProps;

/**
 * The props that drive the animation itself, as opposed to the data props handed down to the
 * children. Everything else is diffed on every update to decide whether to (re)start a transition.
 */
const animationProps: Array<keyof AnimateProps> = [
    'interpolateProps',
    'duration',
    'logFPS',
    'ease',
    'tag',
    'onStart',
    'onEnd',
    'onCancel'
];

/**
 * Module scope on purpose: used as a `useEffect` dependency, so it has to keep its identity
 * between renders.
 */
const defaultInterpolateProps: Array<keyof CommonProps> = [
    'series',
    'maxX',
    'maxY',
    'minX',
    'minY',
    'layerWidth',
    'layerHeight'
];

type DataProps = Record<string, any>;

/**
 * Shallow diff of the data props, or `null` when none of them changed.
 */
function changedProps(prevProps: DataProps, nextProps: DataProps): DataProps | null {
    const changed: DataProps = {};
    let hasChanges = false;
    for (const propName of Object.keys(nextProps)) {
        if (nextProps[propName] !== prevProps[propName]) {
            changed[propName] = nextProps[propName];
            hasChanges = true;
        }
    }
    return hasChanges ? changed : null;
}

/**
 * Animates (actually interpolates) your `series` data. Very useful when you want to have
 * simple and nice transitions between data state.
 *
 * As a wrapper it takes `series` obtained from its parent and gives it to its children.
 *
 * By default, `interpolateProps` list contains all the common props:
 * ['series', 'maxX', 'maxY', 'minX', 'minY', 'layerWidth', 'layerHeight'].
 * Though, sometimes it makes a lot of sense to interpolate only `series`. Especially, when the
 * components wrapped by `<Animate>` are "jumping". Also, you can explicitly define `minY` as a prop
 * to make the limits stable (and therefore prevent the "jumping" effect)
 */
export function Animate(props: AnimateProps): ReactElement {
    const {
        interpolateProps = defaultInterpolateProps,
        duration = 500,
        ease = 'linear',
        tag = 'g',
        onStart,
        onEnd,
        onCancel,
        logFPS,
        ...pickProps
    } = props;

    const [initialState] = useState<DataProps>(() => ({
        ...pickProps,
        ...normalizeSeries(pickProps)
    }));
    const [state, setState] = useState(initialState);

    // The state is only ever written by the timer below, so a ref can mirror it exactly. The
    // transition needs the values it starts from, and reading `state` inside the effect would
    // make it a dependency - which would restart the animation on every frame.
    const animatedRef = useRef(initialState);

    // The props the last transition animated towards. Written inside the effect, never during
    // render, so that it survives a double-invoked or discarded render.
    const appliedPropsRef = useRef<DataProps>(omit(props, animationProps));

    // A transition cannot be torn down by the effect's own cleanup: the effect re-runs on every
    // new `props` object, including the ones that change nothing, and that would cancel a
    // transition still in flight. So the timer lives in a ref, and whoever supersedes it - the
    // next transition or the unmount below - stops it.
    const timerRef = useRef<Timer | null>(null);
    const cancelRef = useRef<(() => void) | undefined>(undefined);

    useEffect(() => {
        const nextProps = omit(props, animationProps);
        const newProps = changedProps(appliedPropsRef.current, nextProps);
        appliedPropsRef.current = nextProps;
        if (!newProps) {
            return;
        }

        if (timerRef.current) {
            timerRef.current.stop();
            timerRef.current = null;
            cancelRef.current?.();
        }

        const interpolate = d3Interpolate(
            pick(animatedRef.current, interpolateProps),
            pick(
                {
                    ...newProps,
                    ...normalizeSeries(newProps)
                },
                interpolateProps
            )
        );

        const easeFunc = isString(ease) ? eases[ease] : isFunction(ease) ? ease : eases.linear;

        cancelRef.current = onCancel;
        onStart?.();

        let i = 0;
        const _timer = timer(elapsed => {
            i++;
            const p = Math.min(elapsed, duration);
            const nextState = {...animatedRef.current, ...interpolate(easeFunc(p / duration))};
            animatedRef.current = nextState;
            setState(nextState);

            if (elapsed >= duration) {
                _timer.stop();
                timerRef.current = null;
                onEnd?.();
                if (logFPS) {
                    console.warn(`${i * (1000 / duration)}fps; ${i} frames in ${duration}ms`);
                }
            }
        });
        timerRef.current = _timer;
    }, [props, interpolateProps, duration, ease, logFPS, onStart, onEnd, onCancel]);

    useEffect(
        () => () => {
            if (timerRef.current) {
                timerRef.current.stop();
                timerRef.current = null;
                cancelRef.current?.();
            }
        },
        []
    );

    return React.createElement(
        tag,
        {className: pickProps.className},
        proxyChildren(pickProps.children, omitBy(state, isUndefined), {
            layerWidth: state.layerWidth,
            layerHeight: state.layerHeight,
            scaleX: pickProps.scaleX,
            scaleY: pickProps.scaleY
        })
    );
}
