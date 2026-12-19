import type {StoryFn, Meta} from '@storybook/react';
import type {LabelsProps} from './Labels.js';

import React from 'react';

import {Chart} from './Chart.js';
import {Dots} from './Dots.js';
import {Layer} from './Layer.js';
import {Labels} from './Labels.js';

export default {
    title: 'Components/Graphics/Labels',
    component: Labels
} as Meta<typeof Labels>;

const series = [
    {
        data: [1, 2, 3]
    },
    {
        data: [5, 7, 11]
    },
    {
        data: [13, 17, 19]
    }
];

const Template: StoryFn<typeof Labels> = ({series, minY, ...args}: LabelsProps) => (
    <Chart width={600} height={300} series={series} minY={minY}>
        <Layer width='95%' height='85%' position='center bottom'>
            <Dots />
            <Labels {...args} />
        </Layer>
    </Chart>
);

export const Story1 = Template.bind({});
Story1.storyName = 'default';
Story1.args = {
    series: series,
    minY: 0,
    label: ({point}) => `y=${point.y}`,
    dotStyle: {
        textAnchor: 'middle',
        dominantBaseline: 'text-after-edge',
        fontFamily: 'sans-serif',
        fontSize: '0.65em'
    },
    labelAttributes: {
        y: -4
    }
};
