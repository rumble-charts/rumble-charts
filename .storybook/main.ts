import type {StorybookConfig} from '@storybook/react-vite';

const config: StorybookConfig = {
    stories: ['../docs/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
    addons: ['@storybook/addon-links', '@storybook/addon-docs', 'storybook-addon-playroom'],
    framework: {
        name: '@storybook/react-vite',
        options: {}
    }
};

export default config;
