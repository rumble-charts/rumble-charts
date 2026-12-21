import type {ReactElement} from 'react';
import type {StrategyFactory} from 'd3-cloud';
import type {GraphicProps, Point, Series, Style} from './types.js';

import React, {useEffect, useState} from 'react';
import {scaleLinear} from 'd3-scale';
import CloudLayout from 'd3-cloud';

import {colorFunc, defaultSchemeName, isUndefined, value} from './helpers/index.js';

export type FontStyle = 'normal' | 'italic' | 'oblique' | 'inherit';
export type FontWeight =
    'normal' | 'bold' | 'bolder' | 'lighter' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900';

type CloudState = {
    labels: Record<number, Record<number, CloudLabel>>;
    series: Series[];
};

export type CloudLabel = Point & {
    text: string;
    size: number;
    seriesIndex: number;
    pointIndex: number;
};

export type CloudSeriesParams = {
    seriesIndex: number;
    series: Series;
    props: CloudProps;
};

export type CloudLabelParams = {
    seriesIndex: number;
    pointIndex: number;
    point: Point;
    label: CloudLabel;
    series: Series;
    props: CloudProps;
};

export type CloudProps = {
    font?: string | ((params: CloudLabel, index: number) => string);
    minFontSize?: number;
    maxFontSize?: number;
    fontStyle?: FontStyle | ((params: CloudLabel, index: number) => FontStyle);
    fontWeight?: FontWeight | ((params: CloudLabel, index: number) => FontWeight);
    /**
     * Angle in degrees
     */
    rotate?: number | ((params: CloudLabel, index: number) => number);
    /**
     * Type of spiral used for positioning words. This can either be one of the two
     * built-in spirals, "archimedean" and "rectangular", or an arbitrary spiral
     * generator can be used, of the following form
     */
    spiral?: 'archimedean' | 'rectangular' | ((size: [number, number]) => (t: number) => [number, number]);
    padding?: number | ((params: CloudLabel, index: number) => number);
    random?: () => number;

    labelVisible?: boolean | ((params: CloudLabelParams) => boolean);
    labelAttributes?: Record<string, unknown> | ((params: CloudLabelParams) => Record<string, unknown>);
    labelStyle?: Style | ((params: CloudLabelParams) => Style);

    seriesVisible?: boolean | ((params: CloudSeriesParams) => boolean);
    seriesAttributes?: Record<string, unknown> | ((params: CloudSeriesParams) => Record<string, unknown>);
    seriesStyle?: Style | ((params: CloudSeriesParams) => Style);
} & GraphicProps;

function labelValue<T>(prop: T | ((label: CloudLabel, index: number) => T), label: CloudLabel, index: number): T {
    return typeof prop === 'function' ? (prop as (label: CloudLabel, index: number) => T)(label, index) : prop;
}

/**
 * A d3-cloud 1.x spiral returned an offset from the starting position for a given `t`, while a
 * 2.x strategy returns a generator of absolute candidates. Keeps custom `spiral` props working.
 */
function adaptSpiral(spiral: (size: [number, number]) => (t: number) => [number, number]): StrategyFactory {
    return (initial, context) => {
        const offset = spiral(context.size);
        const direction = context.random() < 0.5 ? 1 : -1;
        let t = -direction;
        return () => {
            t += direction;
            const point = offset(t);
            return point ? {x: initial.x + Math.trunc(point[0]), y: initial.y + Math.trunc(point[1])} : null;
        };
    };
}

/**
 * Renders cloud of tags/keywords. Uses [d3-cloud](https://www.npmjs.com/package/d3-cloud) for calculations.
 * Please notice, `series` data points should have `label` attribute. See example below.
 */
export function Cloud(props: CloudProps): ReactElement {
    const {
        className,
        layerWidth,
        layerHeight,
        colors = defaultSchemeName,
        series,
        minY,
        maxY,
        canvas,
        font = 'serif',
        minFontSize = 10,
        maxFontSize = 100,
        fontStyle = 'normal',
        fontWeight = 'normal',
        rotate,
        spiral = 'archimedean',
        padding = 1,
        random
    } = props;

    const [state, setState] = useState<CloudState>({
        labels: [],
        series: []
    });

    useEffect(() => {
        const scale = scaleLinear().range([minFontSize, maxFontSize]).domain([minY, maxY]);

        const words =
            series?.reduce((words, {data}, seriesIndex) => {
                data.forEach((point: Point, pointIndex) => {
                    words.push({
                        ...point,
                        text: point.label,
                        size: point.y,
                        seriesIndex,
                        pointIndex
                    });
                });
                return words;
            }, [] as CloudLabel[]) || [];

        const layout = new CloudLayout()
            .size([layerWidth, layerHeight])
            // `size()` was a hard boundary in d3-cloud 1.x
            .overflow(false)
            .strategy(typeof spiral === 'function' ? adaptSpiral(spiral) : spiral);

        if (random) {
            layout.random(random);
        }
        if (canvas) {
            layout.canvas(canvas);
        }

        // 1.x chose the default rotation itself, in 30 degree steps
        const randomSource = random || Math.random;

        // 2.x places the words it is handed, one at a time, in the order they are handed
        // over - so the per-word styling and the sort by descending size that 1.x did
        // internally happen here instead.
        const sources = words
            .map((word, index) => ({
                word,
                font: labelValue(font, word, index),
                style: labelValue(fontStyle, word, index),
                weight: labelValue(fontWeight, word, index),
                padding: labelValue(padding, word, index),
                rotate: isUndefined(rotate)
                    ? (Math.trunc(randomSource() * 6) - 3) * 30
                    : labelValue(rotate, word, index),
                size: Math.trunc(scale(word.size))
            }))
            .sort((a, b) => b.size - a.size);

        const labels = [] as CloudState['labels'];
        for (const {word, ...options} of sources) {
            // `!(size > 0)` also drops a NaN: 2.x throws on one, where 1.x quietly replaced it
            if (!word.text || !(options.size > 0)) {
                continue;
            }
            const sprite = layout.getSprite(word.text, {...options, datum: word});
            const placed = sprite && layout.place(sprite);
            if (!placed) {
                continue;
            }
            labels[word.seriesIndex] = labels[word.seriesIndex] || [];
            labels[word.seriesIndex][word.pointIndex] = {
                ...word,
                x: placed.x,
                y: placed.y,
                rotate: placed.rotate,
                size: placed.size,
                font: placed.font
            };
        }

        // biome-ignore lint/nursery/useReactCompiler: the layout rasterizes on a canvas, which a server render does not have
        setState({series, labels});
    }, [
        layerWidth,
        layerHeight,
        series,
        minY,
        maxY,
        canvas,
        font,
        minFontSize,
        maxFontSize,
        fontStyle,
        fontWeight,
        rotate,
        spiral,
        padding,
        random
    ]);

    const color = colorFunc(colors);

    return (
        <g
            className={className}
            style={props.style}
            opacity={props.opacity}
            transform={`translate(${layerWidth / 2},${layerHeight / 2})`}
        >
            {state.series?.map((series, seriesIndex) => {
                if ('seriesVisible' in props) {
                    const seriesVisible = value(props.seriesVisible, {seriesIndex, series, props});
                    if (!seriesVisible) {
                        return;
                    }
                }

                const seriesAttributes = value<Record<string, unknown>>(props.seriesAttributes, {
                    seriesIndex,
                    series,
                    props
                });
                const seriesStyle = value(props.seriesStyle, {seriesIndex, series, props});

                return (
                    <g
                        key={seriesIndex}
                        className={className && `${className}-series ${className}-series-${seriesIndex}`}
                        style={seriesStyle}
                        opacity={series.opacity}
                        {...seriesAttributes}
                    >
                        {series.data.map((point: Point, pointIndex) => {
                            const label = state.labels?.[seriesIndex]?.[pointIndex];
                            if (!label) {
                                return;
                            }

                            if ('labelVisible' in props) {
                                const labelVisible = value(props.labelVisible, {
                                    seriesIndex,
                                    pointIndex,
                                    point,
                                    label,
                                    series,
                                    props
                                });
                                if (!labelVisible) {
                                    return;
                                }
                            }

                            const labelAttributes = value<Record<string, unknown>>(props.labelAttributes, {
                                seriesIndex,
                                pointIndex,
                                point,
                                label,
                                series,
                                props
                            });
                            const labelStyle = value([point.style, series.style, props.labelStyle], {
                                seriesIndex,
                                pointIndex,
                                point,
                                label,
                                series,
                                props
                            });

                            return (
                                <g
                                    key={pointIndex}
                                    className={className && `${className}-label ${className}-label-${+pointIndex}`}
                                    style={{
                                        fontSize: `${label.size}px`,
                                        fontFamily: label.font
                                    }}
                                >
                                    <text
                                        transform={`translate(${label.x},${label.y}),rotate(${label.rotate})`}
                                        fill={point.color || series.color || color(seriesIndex)}
                                        fillOpacity={point.opacity}
                                        textAnchor='middle'
                                        style={labelStyle}
                                        {...labelAttributes}
                                    >
                                        {label.text}
                                    </text>
                                </g>
                            );
                        })}
                    </g>
                );
            })}
        </g>
    );
}
