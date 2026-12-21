import React from 'react';
import {create, act} from './specs/renderer.js';

vi.mock('d3-cloud', () => {
    // Vitest needs the module shape; `Cloud.tsx` uses a default import.
    return {
        default: class CloudLayout {
            width = 1;
            height = 1;
            candidates: any = null;

            size([width, height]: [number, number]) {
                this.width = width;
                this.height = height;
                return this;
            }

            overflow() {
                return this;
            }

            strategy(strategy: any) {
                this.candidates = typeof strategy === 'function' ? strategy : null;
                return this;
            }

            random() {
                return this;
            }

            canvas() {
                return this;
            }

            getSprite(text: string, options: Record<string, any>) {
                return {text, ...options, font: options.font || 'serif', rotate: options.rotate || 0};
            }

            place(sprite: Record<string, any>) {
                // stands in for the real rasterizer: a word fits if it is smaller than the layer
                if (!(sprite.size < this.width && sprite.size < this.height)) {
                    return null;
                }
                let position = {x: 0, y: 0};
                if (this.candidates) {
                    const next = this.candidates(position, {
                        size: [this.width, this.height],
                        aspectRatio: this.width / this.height,
                        bounds: null,
                        overflow: false,
                        random: () => 0.2
                    });
                    // the real layout keeps asking until a candidate fits or the generator gives up
                    position = next() || next() || next() || position;
                }
                return {...sprite, ...position};
            }
        }
    };
});

import {Cloud} from './Cloud.js';
import {Chart} from './Chart.js';

import {generateRandomSeries} from './helpers/index.js';
import {graphicsComponent} from './specs/index.js';

describe('Cloud', () => {
    const WIDTH = 1000;
    const HEIGHT = 1000;

    const series1 = generateRandomSeries(3, 5, {
        min: 20,
        max: 100,
        type: 'object',
        point: ({seriesIndex, pointIndex, value}) => ({label: `${seriesIndex}-${pointIndex}`, y: value / 10})
    });
    const series2 = generateRandomSeries(3, 5, {
        min: 20,
        max: 100,
        type: 'object',
        point: ({seriesIndex, pointIndex, value}) => ({label: `${seriesIndex}-${pointIndex}`, y: value / 10})
    });
    const series3 = [
        {
            data: [
                {x: 0, y: 45, label: '45'},
                {x: 1, y: 50, label: '50'},
                {x: 2, y: 55, label: '55'},
                {x: 3, y: 2, label: ''}
            ]
        }
    ];

    const TestCloud = props => <Cloud {...props} rotate={0} random={() => 0.2} canvas='mock' />;

    graphicsComponent(TestCloud, {
        deepestTag: 'text',
        pointGroupClassName: 'label',
        visibleProperties: {
            seriesVisible: ['g', 'series'],
            labelVisible: ['text']
        },
        attributesProperties: {
            seriesAttributes: ['g', 'series'],
            labelAttributes: ['text']
        },
        styleProperties: {
            seriesStyle: ['g', 'series'],
            labelStyle: ['text']
        },
        seriesObjects3x5: series1,
        chartWidth: WIDTH,
        chartHeight: HEIGHT
    });

    it('should update the chart', () => {
        const renderer = create(
            <Chart width={1000} height={1000} series={series1}>
                <TestCloud />
            </Chart>
        );

        expect(renderer.root.findByType(TestCloud).props.series).toEqual(series1);

        act(() => {
            vi.advanceTimersByTime(100);
        });

        renderer.update(
            <Chart width={1000} height={1000} series={series2}>
                <Cloud />
            </Chart>
        );

        expect(renderer.root.findByType(Cloud).props.series).toEqual(series2);
    });

    it('should support a custom spiral', () => {
        // a d3-cloud 1.x spiral: an offset from the starting position for a given `t`,
        // which skips `t = 0` and then stops by returning nothing
        const spiral = () => (t: number) => (t > 0 && t < 2 ? ([t * 2, t] as [number, number]) : null);

        const renderer = create(
            <Chart width={WIDTH} height={HEIGHT} series={series1}>
                <TestCloud spiral={spiral} />
            </Chart>
        );

        const texts = renderer.root.findAllByType('text');
        expect(texts.length).toBeGreaterThan(0);
        expect(texts[0].props.transform).toEqual('translate(2,1),rotate(0)');
    });

    it('should skip empty labels', () => {
        const width = 100;
        const height = 100;
        const renderer = create(
            <Chart width={width} height={height} series={series3}>
                <Cloud minFontSize={200} maxFontSize={450} />
            </Chart>
        );

        expect(renderer.root.findAllByType('text').length).toBeLessThanOrEqual(2);
    });
});
