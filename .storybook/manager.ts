import {addons} from 'storybook/manager-api';
import {create} from 'storybook/theming';

try {
    const layout = JSON.parse(localStorage['storybook-layout']);
    layout.resizerPanel = layout.resizerPanel || {};
    layout.resizerPanel.x = layout.resizerPanel.x || window.innerWidth - 300;
    localStorage['storybook-layout'] = JSON.stringify(layout);
} catch {
    // No stored layout yet - fall back to Storybook's default.
}

addons.setConfig({
    theme: create({
        base: 'light',
        brandTitle: 'Rumble Charts'
    })
});
