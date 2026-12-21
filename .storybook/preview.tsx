import docs from '@storybook/addon-docs';
import links from '@storybook/addon-links';
import {definePreview} from '@storybook/react-vite';
import playroom from 'storybook-addon-playroom';

// Kept in sync with `baseUrl`/`port` in playroom.config.js. It is not imported from
// there because that file is CommonJS, consumed by the Playroom CLI.
const PLAYROOM_URL = import.meta.env.PROD ? '/playroom/' : 'http://localhost:9000';

export default definePreview({
    addons: [docs(), links(), playroom()],

    parameters: {
        actions: {argTypesRegex: '^on[A-Z].*'},
        options: {
            storySort: {
                method: 'alphabetical',
                order: ['Guides', ['Introduction', 'Installation', 'Getting started']]
            }
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/
            }
        },
        backgrounds: {
            values: []
        },
        playroom: {
            reactElementToJSXStringOptions: {
                sortProps: false,
                showFunctions: false,
                maxInlineAttributesLineLength: 120
            },
            url: PLAYROOM_URL
        }
    }
});
